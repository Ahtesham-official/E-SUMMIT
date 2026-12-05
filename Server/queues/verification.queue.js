import IORedis from 'ioredis';
import { Queue } from 'bullmq';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const redisConnection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

let connectionErrorLogged = false;
redisConnection.on('ready', () => {
  connectionErrorLogged = false;
  console.log('[BullMQ Redis] Connected');
});

redisConnection.on('error', (err) => {
  if (!connectionErrorLogged) {
    console.warn('[BullMQ Redis] Connection error:', err.message || 'Unknown error');
    connectionErrorLogged = true;
  }
});

export const verificationQueue = new Queue('student-verification', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: 1000,
    removeOnFail: 5000,
  },
});

/**
 * Enqueue a student ID verification job.
 * Only passes verificationId in job data (never base64 image payloads).
 */
export async function enqueueVerificationJob(verificationId) {
  return verificationQueue.add(
    'verify-student-id',
    { verificationId },
    { jobId: verificationId }
  );
}

