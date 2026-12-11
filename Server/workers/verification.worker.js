import 'dotenv/config';
import mongoose from 'mongoose';
import { Worker } from 'bullmq';
import { connectDB, Verification, updateUserStudentEligibility } from '../db.js';
import { redisConnection } from '../queues/verification.queue.js';
import { analyzeStudentIdWithGroq } from '../services/ocr.js';
import { doesCollegeMatch } from '../services/collegeMatch.js';
import { downloadVerificationDocument } from '../services/cloudinary.js';
import { parseGroqApiKeys, getKeyId } from '../services/groqKeyPool.js';

const groqKeys = parseGroqApiKeys(process.env);
const GROQ_RPM_PER_KEY = Number(process.env.GROQ_RPM_PER_KEY) || 3;
const GROQ_RPM_LIMIT = Number(process.env.GROQ_RPM_LIMIT) || GROQ_RPM_PER_KEY * Math.max(1, groqKeys.length);
// Invariant: Groq timeout (30s) < reclaim threshold (45s) < lockDuration (60s).
// A live attempt finishes within the Groq timeout, so it is never stolen.
// A crashed attempt is redelivered at least 60s after it started, so its record is always old enough to claim.
const ANALYZING_RECLAIM_MS = 45000;
const WORKER_LOCK_DURATION_MS = 60000;
let worker = null;

async function markPendingManualReview(record, { tag, confidenceScore, reason, aiAnalysis = null }) {
  const now = new Date();
  await Verification.updateOne(
    { verificationId: record.verificationId },
    {
      $set: {
        status: 'pending_manual_review',
        tag: tag || 'suspicious',
        confidenceScore: typeof confidenceScore === 'number' ? confidenceScore : null,
        flaggedSuspicious: true,
        suspicionReason: reason,
        aiAnalysis,
      },
    }
  );

  await updateUserStudentEligibility(
    record.userId,
    {
      status: 'pending_manual_review',
      method: 'student_id_upload',
      institution: record.institution,
      verificationId: record.verificationId,
      tag: tag || 'suspicious',
      confidenceScore: typeof confidenceScore === 'number' ? confidenceScore : null,
      flaggedSuspicious: true,
      reason,
      submittedAt: record.submittedAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: now.toISOString(),
    },
    record.userEmail
  );

  await redisConnection.del('cache:admin:verifications').catch(() => {});
}

async function processVerificationJob(job) {
  const { verificationId } = job.data || {};
  if (!verificationId) {
    console.warn(`[Verification Worker] Job ${job.id} missing verificationId, skipping.`);
    return;
  }

  const staleAnalyzingCutoff = new Date(Date.now() - ANALYZING_RECLAIM_MS);
  const record = await Verification.findOneAndUpdate(
    {
      verificationId,
      $or: [
        { status: 'processing' },
        { status: 'analyzing', updatedAt: { $lt: staleAnalyzingCutoff } },
      ],
    },
    { $set: { status: 'analyzing' } },
    { returnDocument: 'after' }
  );
  if (!record) {
    const existing = await Verification.findOne({ verificationId }).select('status').lean();
    if (!existing || ['approved', 'rejected', 'pending_manual_review'].includes(existing.status)) {
      console.log(`[Verification Worker] Verification ${verificationId} not found or already finalized, skipping.`);
      return;
    }
    throw new Error('verification still in progress, will retry');
  }

  console.log(`[Verification Worker] Processing ${verificationId} for user ${record.userId}...`);

  let ocrResult;
  try {
    ocrResult = await analyzeStudentIdWithGroq(
      record.idCardBase64 || await downloadVerificationDocument(record),
      record.institution,
      record.studentIdNumber
    );
  } catch (err) {
    if (err?.isRateLimit) {
      const retryAfterMs = Number(err.retryAfterMs) || 10000;
      const submittedAtMs = record.submittedAt ? new Date(record.submittedAt).getTime() : Date.now();
      const tenMinutesMs = 10 * 60 * 1000;

      if (retryAfterMs > tenMinutesMs) {
        await markPendingManualReview(record, {
          tag: 'suspicious',
          confidenceScore: 0,
          reason: 'OCR capacity reached; queued for manual review',
        });
        console.warn(`[Verification Worker] ${verificationId} routed to pending_manual_review (retryAfter=${retryAfterMs}ms > 10m).`);
        return;
      }

      if (Date.now() - submittedAtMs > tenMinutesMs) {
        await markPendingManualReview(record, {
          tag: 'suspicious',
          confidenceScore: 0,
          reason: 'Automated OCR rate-limited for over 10 minutes. Sent for manual review.',
        });
        console.warn(`[Verification Worker] ${verificationId} routed to pending_manual_review after >10m of 429 rate limits.`);
        return;
      }

      await Verification.updateOne(
        { verificationId, status: 'analyzing' },
        { $set: { status: 'processing' } }
      ).catch(() => {});
      if (worker) {
        await worker.rateLimit(Math.min(retryAfterMs, 60000));
      }
      throw Worker.RateLimitError();
    }
    throw err;
  }

  const tag = ocrResult.tag || (ocrResult.isSuspicious ? 'suspicious' : 'genuine');
  const confidenceScore = typeof ocrResult.confidenceScore === 'number' ? ocrResult.confidenceScore : 0.5;
  const detectedInstitution = ocrResult.analysis?.detectedInstitution || '';
  const collegeMatches = doesCollegeMatch(record.institution, detectedInstitution);

  if (tag === 'genuine' && !ocrResult.isSuspicious && collegeMatches) {
    const now = new Date();
    const detectedStudentId = ocrResult.analysis?.detectedStudentId || record.studentIdNumber || 'VERIFIED';

    await Verification.updateOne(
      { verificationId },
      {
        $set: {
          status: 'approved',
          tag: 'genuine',
          confidenceScore,
          flaggedSuspicious: false,
          suspicionReason: null,
          aiAnalysis: ocrResult.analysis || null,
          studentIdNumber: detectedStudentId,
          reviewedAt: now,
          reviewNotes: 'Automatically approved by AI / OCR',
        },
      }
    );

    await updateUserStudentEligibility(
      record.userId,
      {
        status: 'verified',
        method: 'groq_ocr_verified',
        institution: record.institution,
        studentIdNumber: detectedStudentId,
        academicYear: record.academicYear || '2026-2027',
        verificationId,
        tag: 'genuine',
        confidenceScore,
        ocrSummary: ocrResult.analysis?.summary,
        submittedAt: record.submittedAt?.toISOString?.() || now.toISOString(),
        verifiedAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
      record.userEmail
    );

    await redisConnection.del('cache:admin:verifications').catch(() => {});
    console.log(`[Verification Worker] ${verificationId} approved via Groq OCR.`);
    return;
  }

  let reason = ocrResult.reason;
  if (tag === 'genuine' && !ocrResult.isSuspicious && !collegeMatches) {
    reason = `Claimed college "${record.institution}" did not match detected institution "${detectedInstitution || 'unknown'}". Sent for manual review.`;
  }

  await markPendingManualReview(record, {
    tag,
    confidenceScore,
    reason,
    aiAnalysis: ocrResult.analysis || null,
  });

  console.log(`[Verification Worker] ${verificationId} routed to pending_manual_review (tag=${tag}).`);
}

async function startWorker() {
  const keyIds = groqKeys.map((k) => getKeyId(k));
  const idsLabel = keyIds.length > 0 ? keyIds.join(', ') : 'none';
  console.log(`[Verification Worker] Groq key pool: ${groqKeys.length} key(s) loaded (ids: ${idsLabel})`);
  if (groqKeys.length === 0) {
    console.error('[Verification Worker] ERROR: GROQ_API_KEYS / GROQ_API_KEY is missing! Automated OCR will fail and route submissions to manual review.');
  } else if (groqKeys.length === 1) {
    console.warn('[Verification Worker] WARNING: Only 1 Groq API key loaded; consider configuring GROQ_API_KEYS for higher throughput and failover.');
  }

  const dbOk = await connectDB();
  if (!dbOk) {
    console.error('[Verification Worker] ERROR: Failed to connect to MongoDB. Exiting.');
    process.exit(1);
  }

  worker = new Worker('student-verification', processVerificationJob, {
    connection: redisConnection,
    concurrency: 3,
    lockDuration: WORKER_LOCK_DURATION_MS,
    limiter: {
      max: GROQ_RPM_LIMIT,
      duration: 60000,
    },
  });

  worker.on('completed', (job) => {
    console.log(`[Verification Worker] Job ${job.id} completed.`);
  });

  worker.on('failed', async (job, err) => {
    console.error(
      `[Verification Worker] Job ${job?.id} failed (attempt ${job?.attemptsMade}/${job?.opts?.attempts}):`,
      err?.message || err
    );

    if (job && job.attemptsMade >= (job.opts?.attempts || 5)) {
      const { verificationId } = job.data || {};
      if (verificationId) {
        try {
          const record = await Verification.findOne({ verificationId });
          if (record && (record.status === 'processing' || record.status === 'analyzing')) {
            await markPendingManualReview(record, {
              tag: 'suspicious',
              confidenceScore: 0,
              reason: `Automated OCR failed after ${job.attemptsMade} attempts (${err?.message || 'Unknown error'}). Sent for manual review.`,
            });
            console.warn(`[Verification Worker] ${verificationId} marked pending_manual_review after exhausting retries.`);
          }
        } catch (fallbackErr) {
          console.error(`[Verification Worker] Failed to mark ${verificationId} for manual review:`, fallbackErr.message);
        }
      }
    }
  });

  const shutdown = async (signal) => {
    console.log(`[Verification Worker] Received ${signal}, shutting down gracefully...`);
    await worker.close();
    await redisConnection.quit().catch(() => {});
    await mongoose.connection.close().catch(() => {});
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  console.log('[Verification Worker] Listening on queue "student-verification" (concurrency: 3)...');
}

startWorker().catch((err) => {
  console.error('[Verification Worker] Fatal startup error:', err);
  process.exit(1);
});

