import 'dotenv/config';
import mongoose from 'mongoose';
import { Worker } from 'bullmq';
import { connectDB, Verification, updateUserStudentEligibility } from '../db.js';
import { redisConnection } from '../queues/verification.queue.js';
import { analyzeStudentIdWithGroq } from '../services/ocr.js';

const STOPWORDS = new Set([
  'of', 'the', 'and', 'for', 'in', 'at', 'to',
  'college', 'university', 'institute', 'institution', 'school',
  'technology', 'engineering', 'science', 'arts', 'commerce', 'management',
]);

function normalizeTokens(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

function getAcronym(tokens) {
  return tokens
    .filter((w) => !['of', 'the', 'and', 'for', 'in', 'at', 'to'].includes(w))
    .map((w) => w[0])
    .join('');
}

/**
 * Check whether the institution detected by OCR plausibly matches the claimed college.
 */
function doesCollegeMatch(claimedCollege, detectedInstitution) {
  if (!claimedCollege || !detectedInstitution) return false;

  const claimedNorm = claimedCollege.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const detectedNorm = detectedInstitution.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

  if (!claimedNorm || !detectedNorm) return false;
  if (claimedNorm.includes(detectedNorm) || detectedNorm.includes(claimedNorm)) return true;

  const claimedTokens = normalizeTokens(claimedCollege);
  const detectedTokens = normalizeTokens(detectedInstitution);

  const claimedAcronym = getAcronym(claimedTokens);
  const detectedAcronym = getAcronym(detectedTokens);
  if (
    (claimedNorm.replace(/\s+/g, '') === detectedAcronym && detectedAcronym.length >= 2) ||
    (detectedNorm.replace(/\s+/g, '') === claimedAcronym && claimedAcronym.length >= 2)
  ) {
    return true;
  }

  const claimedSignificant = claimedTokens.filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  const detectedSet = new Set(detectedTokens.filter((w) => w.length >= 3 && !STOPWORDS.has(w)));

  return claimedSignificant.some((w) => detectedSet.has(w));
}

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

  const record = await Verification.findOne({ verificationId });
  if (!record) {
    console.warn(`[Verification Worker] Verification ${verificationId} not found, skipping.`);
    return;
  }

  if (record.status !== 'processing') {
    console.log(`[Verification Worker] Verification ${verificationId} already has status '${record.status}', skipping.`);
    return;
  }

  console.log(`[Verification Worker] Processing ${verificationId} for user ${record.userId}...`);

  const ocrResult = await analyzeStudentIdWithGroq(
    record.idCardBase64,
    record.institution,
    record.studentIdNumber
  );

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
  if (!process.env.GROQ_API_KEY) {
    console.error('[Verification Worker] ERROR: GROQ_API_KEY is missing! Automated OCR will fail and route submissions to manual review.');
  }

  const dbOk = await connectDB();
  if (!dbOk) {
    console.error('[Verification Worker] ERROR: Failed to connect to MongoDB. Exiting.');
    process.exit(1);
  }

  const worker = new Worker('student-verification', processVerificationJob, {
    connection: redisConnection,
    concurrency: 3,
  });

  worker.on('completed', (job) => {
    console.log(`[Verification Worker] Job ${job.id} completed.`);
  });

  worker.on('failed', async (job, err) => {
    console.error(
      `[Verification Worker] Job ${job?.id} failed (attempt ${job?.attemptsMade}/${job?.opts?.attempts}):`,
      err?.message || err
    );

    if (job && job.attemptsMade >= (job.opts?.attempts || 3)) {
      const { verificationId } = job.data || {};
      if (verificationId) {
        try {
          const record = await Verification.findOne({ verificationId });
          if (record && record.status === 'processing') {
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
