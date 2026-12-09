import fetch from 'node-fetch';
import { getDefaultGroqKeyPool, KeyPoolExhaustedError } from './groqKeyPool.js';

function parseRetryAfterMs(headerVal, defaultMs = 10000) {
  if (!headerVal) return defaultMs;
  const seconds = Number(headerVal);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.ceil(seconds * 1000);
  }
  const dateMs = Date.parse(headerVal);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return defaultMs;
}

/**
 * Run Groq Multimodal OCR & AI Document Forensic analysis on a student ID card.
 * Throws on transient errors (network failures, HTTP 429, 5xx) so callers/BullMQ can retry.
 */
export async function analyzeStudentIdWithGroq(idCardBase64, expectedCollege, expectedId) {
  const GROQ_OCR_MODEL = process.env.GROQ_OCR_MODEL || 'qwen/qwen3.8-27b';
  const keyPool = await getDefaultGroqKeyPool();

  if (keyPool.size() === 0) {
    console.error('[Groq OCR] ERROR: GROQ_API_KEYS / GROQ_API_KEY is not configured! Cannot run automated OCR.');
    return {
      success: false,
      isSuspicious: true,
      tag: 'suspicious',
      confidenceScore: 0,
      reason: 'No Groq API key configured on server. Requires manual review.',
      error: 'NO_GROQ_API_KEY'
    };
  }

  // Ensure base64 data URI format - strip and rebuild if needed
  let imageUrl = idCardBase64;
  if (!imageUrl.startsWith('data:')) {
    imageUrl = `data:image/jpeg;base64,${imageUrl}`;
  }

  // Extract just the base64 portion for size validation
  const base64Data = imageUrl.split(',')[1] || imageUrl;
  const estimatedSizeBytes = Math.ceil((base64Data.length * 3) / 4);

  // Groq has a ~20MB payload limit; if image is too large, route to manual review
  if (estimatedSizeBytes > 15 * 1024 * 1024) {
    return {
      success: false,
      isSuspicious: true,
      tag: 'suspicious',
      confidenceScore: 0,
      reason: 'Image file is too large for automated OCR analysis. Sent for manual review.',
      error: 'IMAGE_TOO_LARGE'
    };
  }

  const prompt = `You are an automated forensic document analyst for a university conference.
Analyze this uploaded student ID card image carefully.

Tasks:
1. OCR extraction: Extract visible institution/college name, student ID number, student name, and expiration/academic year from the card.
2. AI-Generation & Fraud Detection: Look for signs that this is an AI-generated image (e.g. Midjourney/Stable Diffusion/DALL-E artifacts, nonsensical text, inconsistent typography, distorted logos, unrealistic textures, warped borders, unnatural hands/faces, synthetic lighting).
3. Classification & Confidence Scoring:
   - "genuine": Clear, authentic student ID card with readable college and student details (confidence score: 0.75 - 1.00).
   - "suspicious": Borderline, blurry, questionable edits, mismatch in college/ID, or possible AI-generated features (confidence score: 0.40 - 0.74).
   - "spam": Totally unrelated image (selfie, scenery, random photo, meme, blank, advertisement, or obvious fake) that is NOT a student ID card (confidence score: 0.00 - 0.39).

Expected college (if provided): ${expectedCollege || 'Not specified'}
Expected student ID (if provided): ${expectedId || 'Not specified'}

Respond strictly in valid JSON format only. No markdown, no code fences, no explanation outside JSON:
{
  "isAuthentic": true,
  "isAiGenerated": false,
  "isSuspicious": false,
  "confidenceScore": 0.85,
  "tag": "genuine",
  "detectedInstitution": "Name of college/university visible on card",
  "detectedStudentId": "ID number visible on card",
  "detectedStudentName": "Name visible on card",
  "suspicionReasons": [],
  "summary": "Brief summary of analysis"
}`;

  const requestBody = {
    model: GROQ_OCR_MODEL,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url: imageUrl,
              detail: 'high'
            }
          }
        ]
      }
    ],
    temperature: 0.1,
    max_tokens: 800
  };

  console.log(`[Groq OCR] Sending analysis request using model: ${GROQ_OCR_MODEL}`);

  const maxAttempts = keyPool.size();
  let sawRateLimit = false;
  let sawInvalid = false;
  let minRetryAfterMs = Infinity;
  let data = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    let activeKey;
    try {
      activeKey = await keyPool.acquireKey();
    } catch (err) {
      if (err instanceof KeyPoolExhaustedError) {
        if (sawInvalid && !sawRateLimit) {
          return {
            success: false,
            isSuspicious: true,
            tag: 'suspicious',
            confidenceScore: 0,
            reason: 'All configured Groq API keys are invalid or unauthorized. Sent for manual review.',
            error: 'ALL_KEYS_INVALID'
          };
        }
        const rateLimitErr = new Error('Groq OCR rate limited (429): all keys cooling down');
        rateLimitErr.isRateLimit = true;
        rateLimitErr.retryAfterMs = err.retryAfterMs || 10000;
        throw rateLimitErr;
      }
      throw err;
    }

    let response;
    let bodyData;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    try {
      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${activeKey.key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });
      bodyData = await response.json().catch(() => ({}));
    } catch (networkErr) {
      if (networkErr?.name === 'AbortError') {
        const timeoutErr = new Error('Groq OCR request timed out after 30000ms');
        console.error('[Groq OCR] Request timeout (will retry):', timeoutErr.message);
        throw timeoutErr;
      }
      console.error('[Groq OCR] Network/Fetch exception (will retry):', networkErr.message);
      throw networkErr;
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errMsg = bodyData?.error?.message || `Groq API responded with status ${response.status}`;

      if (response.status === 429) {
        const retryAfterMs = parseRetryAfterMs(response.headers.get('retry-after'), 10000);
        await keyPool.markRateLimited(activeKey.id, retryAfterMs);
        sawRateLimit = true;
        minRetryAfterMs = Math.min(minRetryAfterMs, retryAfterMs);
        console.warn(`[Groq OCR] key #${activeKey.index} (id=${activeKey.id}) rate limited (429), cooldown ${retryAfterMs}ms`);
        continue;
      }

      if (response.status === 401 || response.status === 403) {
        await keyPool.markInvalid(activeKey.id);
        sawInvalid = true;
        continue;
      }

      // Throw on 5xx server errors so BullMQ retries
      if (response.status >= 500) {
        console.warn(`[Groq OCR] Transient API Error (${response.status}): ${errMsg}`);
        throw new Error(`Groq OCR transient error (${response.status}): ${errMsg}`);
      }

      console.warn('[Groq OCR] API Error:', errMsg, JSON.stringify(bodyData?.error || {}));
      return {
        success: false,
        isSuspicious: true,
        tag: 'suspicious',
        confidenceScore: 0.45,
        reason: `OCR service error (${response.status}): ${errMsg}. Sent for manual verification.`,
        error: errMsg
      };
    }

    const usage = bodyData?.usage || {};
    console.log(
      `[Groq OCR] key #${activeKey.index} served request, tokens: prompt=${usage.prompt_tokens ?? 0} completion=${usage.completion_tokens ?? 0} total=${usage.total_tokens ?? 0}`
    );
    data = bodyData;
    break;
  }

  if (!data) {
    if (sawRateLimit) {
      const rateLimitErr = new Error('Groq OCR rate limited (429): all keys exhausted');
      rateLimitErr.isRateLimit = true;
      rateLimitErr.retryAfterMs = Number.isFinite(minRetryAfterMs) ? minRetryAfterMs : 10000;
      throw rateLimitErr;
    }
    return {
      success: false,
      isSuspicious: true,
      tag: 'suspicious',
      confidenceScore: 0,
      reason: 'All configured Groq API keys are invalid or unauthorized. Sent for manual review.',
      error: 'ALL_KEYS_INVALID'
    };
  }

  const content = data?.choices?.[0]?.message?.content || '{}';
  let parsed;
  try {
    const cleaned = content.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    parsed = JSON.parse(cleaned);
  } catch {
    console.warn('[Groq OCR] Failed to parse JSON response, treating as text:', content.substring(0, 200));
    parsed = {
      isAuthentic: true,
      isAiGenerated: false,
      isSuspicious: false,
      confidenceScore: 0.5,
      tag: 'suspicious',
      summary: content
    };
  }

  // Determine normalized confidence score (0 to 1)
  let score = typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : 0.5;
  if (score > 1 && score <= 100) score = score / 100;
  score = Math.max(0, Math.min(1, score));

  // Derive or sanitize tag: 'genuine' | 'suspicious' | 'spam'
  let tag = (parsed.tag || '').toLowerCase().trim();
  if (!['genuine', 'suspicious', 'spam'].includes(tag)) {
    if (parsed.isAiGenerated || score < 0.4) {
      tag = 'spam';
    } else if (!parsed.isAuthentic || parsed.isSuspicious || score < 0.75) {
      tag = 'suspicious';
    } else {
      tag = 'genuine';
    }
  }

  // If marked genuine but score is low or marked AI-generated, override safely
  if (tag === 'genuine' && (parsed.isAiGenerated || score < 0.6)) {
    tag = 'suspicious';
  }

  parsed.confidenceScore = score;
  parsed.tag = tag;

  const isSuspicious = tag !== 'genuine';

  console.log(`[Groq OCR] Analysis complete - Tag: ${tag.toUpperCase()}, Score: ${(score * 100).toFixed(0)}%, Authentic: ${parsed.isAuthentic}, AI Generated: ${parsed.isAiGenerated}`);

  return {
    success: true,
    tag,
    confidenceScore: score,
    isSuspicious,
    analysis: parsed,
    reason: isSuspicious
      ? (parsed.suspicionReasons?.join(', ') || `Flagged as ${tag} with ${(score * 100).toFixed(0)}% confidence score.`)
      : 'Verified authentic by Groq OCR'
  };
}

