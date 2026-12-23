import crypto from 'crypto';

const COOLDOWN_KEY_PREFIX = 'groq:cooldown:';
const INVALID_KEY_COOLDOWN_MS = 60 * 60 * 1000; // 1 hour

export class KeyPoolExhaustedError extends Error {
  constructor(retryAfterMs = 10000, message = 'All Groq API keys are currently cooling down.') {
    super(message);
    this.name = 'KeyPoolExhaustedError';
    this.retryAfterMs = Math.max(0, Math.ceil(Number(retryAfterMs) || 0));
  }
}

/**
 * Parse Groq API keys from all supported env formats, in priority order:
 * (a) GROQ_API_KEYS (comma-separated)
 * (b) GROQ_API_KEY_<N> (numbered env vars, sorted numerically)
 * (c) GROQ_API_KEY (single key)
 * Trims, drops empties, and dedupes while preserving order.
 */
export function parseGroqApiKeys(env = process.env) {
  const seen = new Set();
  const keys = [];

  const addKey = (raw) => {
    if (typeof raw !== 'string') return;
    const trimmed = raw.trim().replace(/^['"]|['"]$/g, '').trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      keys.push(trimmed);
    }
  };

  if (typeof env?.GROQ_API_KEYS === 'string' && env.GROQ_API_KEYS.trim().length > 0) {
    const rawList = env.GROQ_API_KEYS.trim().replace(/^['"]|['"]$/g, '');
    const before = keys.length;
    for (const part of rawList.split(/[,\r\n;]+/)) {
      addKey(part);
    }
    console.log(`[Groq KeyPool] Loaded ${keys.length - before} key(s) from GROQ_API_KEYS`);
  }

  if (env && typeof env === 'object') {
    const numbered = Object.keys(env)
      .map((name) => {
        const match = /^GROQ_API_KEY_(\d+)$/.exec(name);
        return match ? { name, num: Number(match[1]) } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.num - b.num);

    for (const { name } of numbered) {
      addKey(env[name]);
    }
  }

  addKey(env?.GROQ_API_KEY);
  return keys;
}

export function getKeyId(key) {
  return crypto.createHash('sha256').update(key).digest('hex').slice(0, 8);
}

/**
 * Create a round-robin Groq API key pool with shared Redis cooldowns
 * and automatic in-memory fallback.
 */
export function createGroqKeyPool({ keys, redis = null, now = () => Date.now() } = {}) {
  const rawKeys = Array.isArray(keys) ? keys : parseGroqApiKeys(process.env);
  const entries = rawKeys.map((key, index) => ({
    key,
    id: getKeyId(key),
    index,
  }));
  const byId = new Map(entries.map((e) => [e.id, e]));
  const memoryCooldowns = new Map(); // id -> expiresAtMs
  let cursor = 0;

  function getMemoryRemainingMs(id) {
    const expiresAt = memoryCooldowns.get(id);
    if (!expiresAt) return 0;
    const remaining = expiresAt - now();
    if (remaining <= 0) {
      memoryCooldowns.delete(id);
      return 0;
    }
    return remaining;
  }

  async function getCooldownRemainingMs(id) {
    const redisKey = `${COOLDOWN_KEY_PREFIX}${id}`;
    if (redis) {
      try {
        const pttl = await redis.pttl(redisKey);
        if (typeof pttl === 'number' && pttl > 0) {
          memoryCooldowns.set(id, now() + pttl);
          return pttl;
        }
        if (pttl === -2 || pttl === 0) {
          memoryCooldowns.delete(id);
          return 0;
        }
      } catch (err) {
        console.warn(`[Groq KeyPool] Redis pttl failed for id=${id}, using in-memory fallback:`, err.message);
      }
    }
    return getMemoryRemainingMs(id);
  }

  async function setCooldown(id, ms) {
    const ttlMs = Math.max(1, Math.ceil(Number(ms) || 10000));
    memoryCooldowns.set(id, now() + ttlMs);

    if (redis) {
      const redisKey = `${COOLDOWN_KEY_PREFIX}${id}`;
      try {
        await redis.set(redisKey, '1', 'PX', ttlMs);
      } catch (err) {
        console.warn(`[Groq KeyPool] Redis set failed for id=${id}, kept in-memory cooldown:`, err.message);
      }
    }
  }

  return {
    size() {
      return entries.length;
    },

    async acquireKey() {
      if (entries.length === 0) {
        throw new Error('No Groq API keys configured.');
      }

      let shortestRemainingMs = Infinity;

      for (let i = 0; i < entries.length; i += 1) {
        const idx = (cursor + i) % entries.length;
        const entry = entries[idx];
        const remainingMs = await getCooldownRemainingMs(entry.id);

        if (remainingMs <= 0) {
          cursor = (idx + 1) % entries.length;
          return { key: entry.key, id: entry.id, index: entry.index };
        }

        if (remainingMs < shortestRemainingMs) {
          shortestRemainingMs = remainingMs;
        }
      }

      throw new KeyPoolExhaustedError(
        Number.isFinite(shortestRemainingMs) ? shortestRemainingMs : 10000
      );
    },

    async markRateLimited(id, ms = 10000) {
      await setCooldown(id, ms);
    },

    async markInvalid(id) {
      const entry = byId.get(id);
      const indexLabel = entry ? `#${entry.index}` : '#?';
      console.error(
        `[Groq KeyPool] ERROR: Groq API key ${indexLabel} (id=${id}) is invalid, revoked, or suspended (401/403). Disabled for 1 hour.`
      );
      await setCooldown(id, INVALID_KEY_COOLDOWN_MS);
    },
  };
}

let defaultPoolPromise = null;

export async function getDefaultGroqKeyPool() {
  if (!defaultPoolPromise) {
    defaultPoolPromise = (async () => {
      let redis = null;
      try {
        const mod = await import('../queues/verification.queue.js');
        redis = mod.redisConnection;
      } catch (err) {
        console.warn('[Groq KeyPool] Could not load Redis connection, using in-memory cooldowns:', err.message);
      }
      return createGroqKeyPool({ redis });
    })();
  }
  return defaultPoolPromise;
}
