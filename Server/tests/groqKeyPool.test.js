import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseGroqApiKeys,
  createGroqKeyPool,
  KeyPoolExhaustedError,
  getKeyId,
} from '../services/groqKeyPool.js';

test('parseGroqApiKeys trims, drops empties, dedupes, and falls back to GROQ_API_KEY', () => {
  assert.deepEqual(
    parseGroqApiKeys({ GROQ_API_KEYS: '  key-a , , key-b, key-a ,  key-c  ' }),
    ['key-a', 'key-b', 'key-c']
  );

  assert.deepEqual(
    parseGroqApiKeys({ GROQ_API_KEYS: ' ,  , ', GROQ_API_KEY: '  single-key  ' }),
    ['single-key']
  );

  assert.deepEqual(
    parseGroqApiKeys({ GROQ_API_KEY: 'single-key' }),
    ['single-key']
  );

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
