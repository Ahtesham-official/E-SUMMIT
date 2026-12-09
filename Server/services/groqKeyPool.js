import crypto from 'crypto';

/**
 * Parse GROQ_API_KEYS (comma-separated, trimmed, non-empty, deduped),
 * falling back to GROQ_API_KEY for single-key setups.
 */
export function parseGroqApiKeys(env = process.env) {
  const rawList = env?.GROQ_API_KEYS;
  if (typeof rawList === 'string' && rawList.trim().length > 0) {
    const seen = new Set();
    const keys = [];
    for (const part of rawList.split(',')) {
      const trimmed = part.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        keys.push(trimmed);
      }
    }
    if (keys.length > 0) return keys;
  }

  const single = typeof env?.GROQ_API_KEY === 'string' ? env.GROQ_API_KEY.trim() : '';
  return single ? [single] : [];
}

export function getKeyId(key) {
  return crypto.createHash('sha256').update(key).digest('hex').slice(0, 8);
}
