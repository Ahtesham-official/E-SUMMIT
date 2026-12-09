import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseGroqApiKeys,
  createGroqKeyPool,
  KeyPoolExhaustedError,
  getKeyId,
} from '../services/groqKeyPool.js';

test('parseGroqApiKeys trims, drops empties, dedupes, and merges all env formats', () => {
  assert.deepEqual(
    parseGroqApiKeys({ GROQ_API_KEYS: '  key-a , , key-b, key-a ,  key-c  ' }),
    ['key-a', 'key-b', 'key-c']
  );

  // Numbered vars with gaps sorted numerically (_2 before _10)
  assert.deepEqual(
    parseGroqApiKeys({
      GROQ_API_KEY_10: 'key-10',
      GROQ_API_KEY_2: 'key-2',
      GROQ_API_KEY_1: 'key-1',
      GROQ_API_KEY_5: '   ',
    }),
    ['key-1', 'key-2', 'key-10']
  );

  // Merge and dedupe mixed formats (GROQ_API_KEYS + GROQ_API_KEY_<N> + GROQ_API_KEY)
  assert.deepEqual(
    parseGroqApiKeys({
      GROQ_API_KEYS: 'key-a, key-b',
      GROQ_API_KEY_2: 'key-b',
      GROQ_API_KEY_1: 'key-c',
      GROQ_API_KEY: 'key-a',
    }),
    ['key-a', 'key-b', 'key-c']
  );

  // 1 / 3 / 10 keys via numbered vars
  const oneKey = parseGroqApiKeys({ GROQ_API_KEY: 'only-key' });
  assert.equal(oneKey.length, 1);

  const threeKeys = parseGroqApiKeys({
    GROQ_API_KEY_1: 'k1',
    GROQ_API_KEY_2: 'k2',
    GROQ_API_KEY_3: 'k3',
  });
  assert.equal(threeKeys.length, 3);

  const tenEnv = {};
  for (let i = 1; i <= 10; i += 1) tenEnv[`GROQ_API_KEY_${i}`] = `k${i}`;
  const tenKeys = parseGroqApiKeys(tenEnv);
  assert.equal(tenKeys.length, 10);
  assert.equal(tenKeys[1], 'k2');
  assert.equal(tenKeys[9], 'k10');

  assert.deepEqual(parseGroqApiKeys({}), []);
});

test('acquireKey rotates round-robin over keys', async () => {
  const pool = createGroqKeyPool({ keys: ['gsk_test_1', 'gsk_test_2', 'gsk_test_3'] });

  const k0 = await pool.acquireKey();
  const k1 = await pool.acquireKey();
  const k2 = await pool.acquireKey();
  const k3 = await pool.acquireKey();

  assert.equal(k0.index, 0);
  assert.equal(k0.id, getKeyId('gsk_test_1'));
  assert.equal(k1.index, 1);
  assert.equal(k2.index, 2);
  assert.equal(k3.index, 0);
});

test('cooled-down key is skipped and expires after cooldown', async () => {
  let currentMs = 1_000_000;
  const pool = createGroqKeyPool({
    keys: ['gsk_secret_alpha', 'gsk_secret_beta'],
    now: () => currentMs,
  });

  const first = await pool.acquireKey();
  assert.equal(first.index, 0);

  await pool.markRateLimited(first.id, 15000);

  const next1 = await pool.acquireKey();
  const next2 = await pool.acquireKey();
  assert.equal(next1.index, 1);
  assert.equal(next2.index, 1);

  currentMs += 15001;
  const recovered = await pool.acquireKey();
  assert.equal(recovered.index, 0);
});

test('all-cooling throws KeyPoolExhaustedError with shortest retryAfterMs and no raw keys', async () => {
  let currentMs = 5_000_000;
  const rawKeys = ['gsk_raw_one_secret', 'gsk_raw_two_secret'];
  const pool = createGroqKeyPool({
    keys: rawKeys,
    now: () => currentMs,
  });

  await pool.markRateLimited(getKeyId(rawKeys[0]), 4 * 60 * 60 * 1000); // 4 hours (not capped)
  await pool.markRateLimited(getKeyId(rawKeys[1]), 12000);

  let caught = null;
  try {
    await pool.acquireKey();
  } catch (err) {
    caught = err;
  }

  assert.ok(caught instanceof KeyPoolExhaustedError);
  assert.equal(caught.retryAfterMs, 12000);
  for (const raw of rawKeys) {
    assert.equal(caught.message.includes(raw), false);
  }
});

test('markInvalid disables key for 1 hour and logs only id and index', async () => {
  let currentMs = 10_000_000;
  const rawKeys = ['gsk_invalid_secret_key', 'gsk_valid_secret_key'];
  const pool = createGroqKeyPool({
    keys: rawKeys,
    now: () => currentMs,
  });

  const logged = [];
  const origError = console.error;
  console.error = (...args) => logged.push(args.join(' '));
  try {
    await pool.markInvalid(getKeyId(rawKeys[0]));
  } finally {
    console.error = origError;
  }

  assert.equal(logged.length, 1);
  assert.ok(logged[0].includes('#0'));
  assert.ok(logged[0].includes(getKeyId(rawKeys[0])));
  assert.equal(logged[0].includes(rawKeys[0]), false);

  const acquired = await pool.acquireKey();
  assert.equal(acquired.index, 1);

  // Still disabled after 30 minutes
  currentMs += 30 * 60 * 1000;
  const stillSecond = await pool.acquireKey();
  assert.equal(stillSecond.index, 1);

  // Re-enabled after 1 hour
  currentMs += 31 * 60 * 1000;
  const reenabled = await pool.acquireKey();
  assert.equal(reenabled.index, 0);
});
