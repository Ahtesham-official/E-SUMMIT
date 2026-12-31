import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createClerkClient, verifyToken } from '@clerk/backend';
import fetch from 'node-fetch';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { tickets } from './ticketsConfig.js';
import {
  connectDB,
  User,
  PassRegistration,
  Verification,
  syncSignedInUser,
  upsertPassRegistration,
  getUserPassRegistrations,
  isDBConnected,
  getUserStudentEligibility,
  updateUserStudentEligibility,
} from './db.js';
import { enqueueVerificationJob } from './queues/verification.queue.js';
import { createClient } from 'redis';
import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import nodemailer from 'nodemailer';
import {
  deleteVerificationDocument,
  getVerificationDocumentUrl,
  InvalidStudentDocumentError,
  uploadVerificationDocument,
} from './services/cloudinary.js';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    reconnectStrategy: (retries) => Math.min(250 * (2 ** Math.min(retries, 5)), 5000)
  }
});

function getRedisErrorMessage(err) {
  const causes = Array.isArray(err.errors)
    ? err.errors.map((cause) => cause.message || String(cause)).join('; ')
    : '';
  return causes || err.message || err.name || 'Unknown connection error';
}

let redisUnavailableLogged = false;

redisClient.on('ready', () => {
  redisUnavailableLogged = false;
  console.log('[Redis] Connected for caching and rate limiting');
});

redisClient.on('error', (err) => {
  if (!redisUnavailableLogged) {
    console.warn(
      '[Redis] Unavailable; using in-memory rate limits and skipping cache:',
      getRedisErrorMessage(err)
    );
    redisUnavailableLogged = true;
  }
});

redisClient.connect().catch((err) => {
  console.warn(
    '[Redis] Initial connection failed; the server will continue without Redis:',
    getRedisErrorMessage(err)
  );
});

// Helper: send commands through RedisStore for express-rate-limit v7+
const sendCommand = (...args) => redisClient.sendCommand(args);

function createRateLimiter({ windowMs, max, prefix, message, skip }) {
  const options = {
    windowMs,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message,
    ...(skip ? { skip } : {})
  };
  const memoryLimiter = rateLimit(options);
  const redisLimiter = rateLimit({
    ...options,
    store: new RedisStore({ sendCommand, prefix }),
    passOnStoreError: true
  });

  return (req, res, next) => {
    const limiter = redisClient.isReady ? redisLimiter : memoryLimiter;
    return limiter(req, res, next);
  };
}

// ── Rate Limiters ─────────────────────────────────────────────────────────────
const globalLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  prefix: 'rl:global:',
  skip: (req) => req.path.startsWith('/team/media/'),
  message: { success: false, message: 'Too many requests. Please slow down.' }
});

const strictAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  prefix: 'rl:auth:',
  message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' }
});

const otpLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  prefix: 'rl:otp:',
  message: { success: false, message: 'Too many OTP requests. Please try again later.' }
});

const orderLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 15,
  prefix: 'rl:orders:',
  message: { success: false, message: 'Too many order requests. Please wait a moment.' }
});

// Apply global rate limiter to all /api routes
app.use('/api', globalLimiter);

// ── Redis Cache Helpers ───────────────────────────────────────────────────────
async function getCache(key) {
  if (!redisClient.isReady) return null;

  try {
    const raw = await redisClient.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.warn('[Redis Cache] GET failed:', err.message);
    return null;
  }
}

async function setCache(key, value, ttlSeconds = 60) {
  if (!redisClient.isReady) return;

  try {
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (err) {
    console.warn('[Redis Cache] SET failed:', err.message);
  }
}

async function delCache(...keys) {
  if (!redisClient.isReady) return;

  try {
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (err) {
    console.warn('[Redis Cache] DEL failed:', err.message);
  }
}

function cacheMiddleware(keyBuilder, ttlSeconds = 60) {
  return async (req, res, next) => {
    try {
      const cacheKey = await keyBuilder(req);
      if (!cacheKey) return next();

      const cached = await getCache(cacheKey);
      if (cached !== null) {
        res.setHeader('X-Cache', 'HIT');
        return res.status(cached.status || 200).json(cached.body);
      }

      res.setHeader('X-Cache', 'MISS');
      const originalJson = res.json.bind(res);
      res.json = (body) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          setCache(cacheKey, { status: res.statusCode, body }, ttlSeconds);
        }
        return originalJson(body);
      };

      next();
    } catch {
      next();
    }
  };
}

// ── Nodemailer SMTP Transporter (for Student Email OTP) ─────────────────────
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = process.env.SMTP_FROM || (SMTP_USER ? `TCET E-Summit '27 <${SMTP_USER}>` : 'tcetedic@tcetmumbai.in');

const mailTransporter =
  SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    })
    : null;

// ── Clerk backend client ──────────────────────────────────────────────────────
const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

// ── KonfHub config (never exposed to frontend) ────────────────────────────────
const KONFHUB_API_BASE_URL = (process.env.KONFHUB_API_BASE_URL || 'https://api.konfhub.com').replace(/\/$/, '');
const KONFHUB_API_KEY = process.env.KONFHUB_API_KEY;
const KONFHUB_EVENT_ID = process.env.KONFHUB_EVENT_ID;
const KONFHUB_DEFAULT_WIDGET_URL =
  process.env.KONFHUB_DEFAULT_WIDGET_URL || 'https://konfhub.com/widget/id/38580027-52e6-43dc-b984-7b86d3a7b56c';
const RAW_TCET_TICKET_ID = process.env.KONFHUB_TCET_TICKET_ID || '122834|1;';

/**
 * Extracts the pure numeric ID required by KonfHub booking API from raw config.
 * E.g. "124535%7C1%3B" -> decoded to "124535|1;" -> returns "124535"
 */
function extractNumericTicketId(rawId) {
  if (!rawId) return null;
  const decoded = decodeURIComponent(rawId);
  return decoded.split('|')[0].replace(/[^0-9]/g, '');
}

const KONFHUB_TCET_TICKET_ID = extractNumericTicketId(RAW_TCET_TICKET_ID);

// ── Admin Credentials ─────────────────────────────────────────────────────────
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@esummit.in';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@2027';
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || crypto.randomBytes(32).toString('hex');

// Simple admin JWT token generation & verification (no external dep needed)
function generateAdminToken(email) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    email,
    role: 'admin',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  })).toString('base64url');
  const signature = crypto.createHmac('sha256', ADMIN_JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

function verifyAdminToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const expectedSig = crypto.createHmac('sha256', ADMIN_JWT_SECRET)
      .update(`${header}.${payload}`)
      .digest('base64url');
    if (signature !== expectedSig) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    if (decoded.role !== 'admin') return null;
    return decoded;
  } catch {
    return null;
  }
}

// Admin auth middleware
function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Admin authentication required.' });
  }
  const decoded = verifyAdminToken(token);
  if (!decoded) {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin token.' });
  }
  req.adminUser = decoded;
  next();
}

// ── In-Memory State & Stores ──────────────────────────────────────────────────
// For production, these can be mapped to MongoDB or Redis
const eligibilityStore = new Map(); // userId -> { status, method, email, institution, verifiedAt, updatedAt }
const EMAIL_OTP_TTL_SECONDS = 600;
const EMAIL_OTP_MAX_ATTEMPTS = 5;
const EMAIL_OTP_MAX_RESENDS = 5;
const getEmailOtpKey = (emailNorm) => `emailotp:${emailNorm}`;
const getEmailOtpResendKey = (emailNorm) => `emailotp:resend:${emailNorm}`;

const CONFIRM_OTP_LUA = `
local raw = redis.call('GET', KEYS[1])
if not raw then
  return {'NOT_FOUND'}
end
local rec = cjson.decode(raw)
local nowMs = tonumber(ARGV[2])
local maxAttempts = tonumber(ARGV[3])
if rec.expiresAt and nowMs > tonumber(rec.expiresAt) then
  redis.call('DEL', KEYS[1])
  return {'EXPIRED'}
end
rec.attempts = (rec.attempts or 0) + 1
if rec.attempts > maxAttempts then
  redis.call('DEL', KEYS[1])
  return {'MAX_ATTEMPTS'}
end
if rec.otp ~= ARGV[1] then
  redis.call('SET', KEYS[1], cjson.encode(rec), 'KEEPTTL')
  return {'INVALID'}
end
redis.call('DEL', KEYS[1])
return {'OK', rec.institution or ''}
`;

async function setEmailOtpRecord(emailNorm, record) {
  if (!redisClient.isReady) throw new Error('Redis unavailable');
  await redisClient.set(getEmailOtpKey(emailNorm), JSON.stringify(record), { EX: EMAIL_OTP_TTL_SECONDS });
}

async function deleteEmailOtpRecord(emailNorm) {
  if (!redisClient.isReady) return;
  await redisClient.del(getEmailOtpKey(emailNorm));
}

async function incrementEmailOtpResendCount(emailNorm) {
  if (!redisClient.isReady) throw new Error('Redis unavailable');
  const key = getEmailOtpResendKey(emailNorm);
  const count = await redisClient.incr(key);
  if (count === 1) {
    await redisClient.expire(key, EMAIL_OTP_TTL_SECONDS);
  }
  return count;
}

async function confirmEmailOtpAtomic(emailNorm, submittedOtp) {
  if (!redisClient.isReady) throw new Error('Redis unavailable');
  return redisClient.eval(CONFIRM_OTP_LUA, {
    keys: [getEmailOtpKey(emailNorm)],
    arguments: [submittedOtp, String(Date.now()), String(EMAIL_OTP_MAX_ATTEMPTS)],
  });
}

const ordersStore = new Map();      // orderId -> orderRecord
const idempotencyStore = new Map(); // key -> orderId

// Allowed educational domains checklist for student verification OTP
const ALLOWED_EMAIL_DOMAINS = [
  // Existing domains
  'tcetmumbai.in',
  'iitb.ac.in',
  'iitd.ac.in',
  'iitk.ac.in',
  'iitm.ac.in',
  'vjti.ac.in',
  'spit.ac.in',
  'djsce.ac.in',
  'vesit.ac.in',
  'mu.ac.in',
  'somaiya.edu',
  'mitwpu.edu.in',
  'bits-pilani.ac.in',
  'vit.ac.in',
  'srmuniv.ac.in',
  'thadomal.edu',
  'kjsce.edu.in',
  'coep.ac.in',
  'pict.edu',
  // Arts, Science & Commerce
  'xaviers.edu',
  'hindujacollege.com',
  'hindujacollege.edu.in',
  'mithibai.ac.in',
  'nmcce.ac.in',
  'nmcollege.in',
  'jaihindcollege.edu.in',
  'sydenham.ac.in',
  'ruiacollege.edu',
  'gnkhalsa.edu.in',
  'wilsoncollege.edu',
  'kccollege.edu.in',
  // Management (MBA / BBA / BMS)
  'iimmumbai.ac.in',
  'spjimr.org',
  'jbims.edu',
  'welingkar.org',
  // Law (LLB)
  'glcmumbai.com',
  'glcmumbai.org',
  'mnlumumbai.edu.in',
  'law.rizvi.edu.in',
  'rizvi.edu.in',
  // Engineering (B.Tech)
  'ictmumbai.edu.in',
  'vjti.org.in',
  'tsec.edu',
  'thakureducation.org',
  'dbit.in',
  'frcrce.ac.in',
  'ves.ac.in',
  // Medical (MBBS)
  'kem.edu',
  'mcgm.gov.in',
  'tnmcnair.edu.in',
  'ltmgh.com',
  'esic.nic.in',
  // Architecture
  'krvia.ac.in',
  'rizviarchitecture.edu.in',
  'rachanasansad.edu.in',
  'aoamumbai.in',
  'lsrsa.edu.in',
  'lsraheja.org',
  // Pharmacy (B.Pharm)
  'bcp.edu.in',
  'sndt.ac.in',
  'cushahpharmacy.sndt.ac.in',
  'kmkcp.edu.in',
  'bncp.ac.in',
  // Hotel Management
  'ihmctan.edu',
  'atharvahmct.edu.in',
  // Universities & Standalone Institutes
  'tiss.edu',
  'tifr.res.in',
  'hbni.ac.in',
];

// Helper to verify if domain is in checklist
function isDomainAllowed(domain) {
  if (!domain) return false;
  const d = domain.toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.some(allowed => d === allowed || d.endsWith('.' + allowed));
}

// ── Allowed origins for CORS ──────────────────────────────────────────────────
const defaultAllowedOrigins = [
  'https://e-summit-seven.vercel.app',
  'https://tcetesummit27.in',
  'https://www.tcetesummit27.in',
  'http://localhost:5173',
  'http://localhost:3000',
  'https://backend.tcetesummit27.in'
];

const envFrontendUrl = process.env.FRONTEND_URL;
if (envFrontendUrl) {
  envFrontendUrl.split(',').forEach((url) => {
    const trimmed = url.trim();
    if (trimmed && !defaultAllowedOrigins.includes(trimmed)) {
      defaultAllowedOrigins.push(trimmed);
    }
  });
}

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/$/, '');
    const isAllowed =
      defaultAllowedOrigins.some((allowed) => allowed.replace(/\/$/, '') === cleanOrigin) ||
      /\.vercel\.app$/.test(cleanOrigin);

    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error(`CORS error: Origin ${origin} not allowed`));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '12mb' }));

// ── Helper: extract & verify Clerk session token from Authorization header ────
async function getVerifiedClerkUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) throw new Error('Missing bearer token');

  const payload = await verifyToken(token, {
    secretKey: process.env.CLERK_SECRET_KEY,
    clockSkewInMs: 60 * 1000 // 60s leeway for clock drift
  });
  if (!payload || !payload.sub) throw new Error('Invalid Clerk token');

  const clerkUser = await clerk.users.getUser(payload.sub);
  return clerkUser;
}

// ── Helper: get primary verified email ───────────────────────────────────────
function getPrimaryEmail(clerkUser) {
  const primary = clerkUser.emailAddresses?.find(
    (e) => e.id === clerkUser.primaryEmailAddressId
  );
  return primary?.emailAddress || null;
}

// ── Helper: check TCET domain ────────────────────────────────────────────────
function isTCETEmail(email) {
  return email?.toLowerCase().trim().endsWith('@tcetmumbai.in') ?? false;
}

// ── Helper: check existing KonfHub registration ───────────────────────────────
async function checkExistingKonfHubRegistration(email, ticketNumericId = KONFHUB_TCET_TICKET_ID, throwOnError = false) {
  try {
    const url = `${KONFHUB_API_BASE_URL}/event/capture/v2/validate?event_id=${encodeURIComponent(KONFHUB_EVENT_ID)}&ticket_id=${encodeURIComponent(ticketNumericId)}&email=${encodeURIComponent(email)}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'x-api-key': KONFHUB_API_KEY,
        'Content-Type': 'application/json'
      }
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.registered === true) return { alreadyRegistered: true, data };
    if (res.status === 409) return { alreadyRegistered: true, data };
    if (throwOnError && res.status >= 400 && res.status !== 404) {
      throw new Error(`KonfHub validation failed with status ${res.status}`);
    }
    return { alreadyRegistered: false, data };
  } catch (err) {
    if (throwOnError) throw err;
    console.warn('[KonfHub] Validation call failed:', err.message);
    return { alreadyRegistered: false };
  }
}

// ── Helper: capture ticket on KonfHub ─────────────────────────────────────────
async function captureKonfHubTicket(name, email, ticketNumericId) {
  const body = {
    event_id: KONFHUB_EVENT_ID,
    registration_tz: 'Asia/Kolkata',
    registration_details: {
      [ticketNumericId]: [
        { name, email_id: email }
      ]
    }
  };

  const res = await fetch(`${KONFHUB_API_BASE_URL}/event/capture/v2`, {
    method: 'POST',
    headers: {
      'x-api-key': KONFHUB_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    let errMsg = `KonfHub error ${res.status}`;
    if (typeof data?.error === 'string') {
      errMsg = data.error;
    } else if (data?.error?.error_message) {
      errMsg = data.error.error_message;
    } else if (typeof data?.message === 'string') {
      errMsg = data.message;
    }
    const error = new Error(errMsg);
    error.status = res.status;
    error.konfhubData = data;
    throw error;
  }

  return data;
}

async function attachOptionalUser(req, _res, next) {
  try {
    const clerkUser = await getVerifiedClerkUser(req);
    req.clerkUser = clerkUser;
    req.userEmail = getPrimaryEmail(clerkUser);
    req.isTCET = isTCETEmail(req.userEmail);
  } catch {
    req.clerkUser = null;
    req.userEmail = null;
    req.isTCET = false;
  }
  next();
}

async function resolveUserEligibility(userId) {
  const mongoEligibility = await getUserStudentEligibility(userId);
  if (mongoEligibility && mongoEligibility.status && mongoEligibility.status !== 'unverified') {
    return mongoEligibility;
  }
  return eligibilityStore.get(userId) || { status: 'unverified' };
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. GET /api/tickets - Return permitted ticket catalogue based on user status
// ═══════════════════════════════════════════════════════════════════════════════
app.get('/api/tickets', attachOptionalUser, cacheMiddleware(async (req) => {
  const userId = req.clerkUser?.id || 'anon';
  const eligStatus = req.clerkUser
    ? (await resolveUserEligibility(userId)).status
    : 'unverified';
  return `cache:tickets:tcet=${req.isTCET}:uid=${userId}:elig=${eligStatus}`;
}, 60),
  async (req, res) => {
    try {
      let isTCET = false;
      let userEmail = null;
      let userId = null;

      try {
        const clerkUser = await getVerifiedClerkUser(req);
        userId = clerkUser.id;
        userEmail = getPrimaryEmail(clerkUser);
        isTCET = isTCETEmail(userEmail);
      } catch {
        // Unauthenticated or anonymous visitors
        isTCET = false;
      }

      // Security & Filtering Requirement:
      // If user is verified TCET student, ONLY display TCET Student Pass.
      // If user is non-TCET, display non-TCET catalogue.
      let permittedTickets;
      if (isTCET) {
        permittedTickets = tickets.filter(t => t.eligibility.tcetOnly);
      } else {
        permittedTickets = tickets.filter(t => !t.eligibility.tcetOnly);
      }

      // Safe sanitized response (never expose secret backend properties)
      const sanitized = permittedTickets.map(t => ({
        slug: t.slug,
        name: t.name,
        price: t.price,
        originalPrice: t.originalPrice,
        currency: t.currency,
        tag: t.tag,
        shortDescription: t.shortDescription,
        description: t.description,
        inclusions: t.inclusions,
        requiresStudentVerification: t.requiresStudentVerification,
        eligibility: t.eligibility,
      }));

      // Fetch user's student verification status if logged in
      let studentEligibility = null;
      if (userId) {
        studentEligibility = await resolveUserEligibility(userId);
      }

      return res.json({
        success: true,
        isTCET,
        studentEligibility,
        tickets: sanitized
      });
    } catch (err) {
      console.error('[/api/tickets] Error:', err);
      return res.status(500).json({ success: false, message: 'Failed to load tickets.' });
    }
  });

// ═══════════════════════════════════════════════════════════════════════════════
// 2. ELIGIBILITY VERIFICATION API
// ═══════════════════════════════════════════════════════════════════════════════

// GET /api/eligibility/me - Return the current user's verification status
// Short 2s TTL so async student-ID polling (every 3s) does not receive stale cached status.
app.get('/api/eligibility/me', cacheMiddleware(async (req) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const tokenHash = crypto.createHash('sha256').update(auth.slice(7)).digest('hex').slice(0, 16);
  return `cache:eligibility:me:${tokenHash}`;
}, 2),
  async (req, res) => {
    try {
      const clerkUser = await getVerifiedClerkUser(req);
      const userId = clerkUser.id;
      const email = getPrimaryEmail(clerkUser);
      const isTCET = isTCETEmail(email);

      if (isTCET) {
        return res.json({
          success: true,
          status: 'verified',
          isTCET: true,
          institution: 'TCET Mumbai',
          method: 'tcet_email',
          verifiedAt: new Date().toISOString()
        });
      }

      const mongoEligibility = await getUserStudentEligibility(userId);
      const currentRecord =
        mongoEligibility && mongoEligibility.status && mongoEligibility.status !== 'unverified'
          ? mongoEligibility
          : eligibilityStore.get(userId) || { status: 'unverified' };

      return res.json({
        success: true,
        isTCET: false,
        ...currentRecord
      });
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
    }
  });

// POST /api/eligibility/email/start - Start college email OTP verification
app.post('/api/eligibility/email/start', otpLimiter, async (req, res) => {
  try {
    const clerkUser = await getVerifiedClerkUser(req);
    const { collegeEmail, collegeName } = req.body;

    if (!collegeEmail || typeof collegeEmail !== 'string') {
      return res.status(400).json({ success: false, message: 'Valid college email is required.' });
    }

    const emailNorm = collegeEmail.toLowerCase().trim();
    const domain = emailNorm.split('@')[1];

    if (!domain) {
      return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    // Domain check against recognized educational institutions checklist array
    if (!isDomainAllowed(domain)) {
      return res.status(400).json({
        success: false,
        message: `The domain "@${domain}" is not in our approved student institutions checklist. Please use your official college email or upload your student ID card for verification.`
      });
    }

    // Rate limiting: separate persistent resend counter in shared Redis
    let resendCount;
    try {
      resendCount = await incrementEmailOtpResendCount(emailNorm);
    } catch (redisErr) {
      console.error('[Redis OTP] Resend counter failed:', redisErr.message);
      return res.status(503).json({ success: false, message: 'Verification service temporarily unavailable. Please try again.' });
    }
    if (resendCount > EMAIL_OTP_MAX_RESENDS) {
      return res.status(429).json({ success: false, message: 'Too many OTP requests. Please try again in 10 minutes.' });
    }

    // Generate 6-digit cryptographic OTP
    const otp = Math.floor(100000 + crypto.randomInt(900000)).toString();
    const expiresAt = Date.now() + EMAIL_OTP_TTL_SECONDS * 1000; // 10 minutes

    try {
      await setEmailOtpRecord(emailNorm, {
        otp,
        expiresAt,
        attempts: 0,
        userId: clerkUser.id,
        institution: collegeName || domain
      });
    } catch (redisErr) {
      console.error('[Redis OTP] Write failed:', redisErr.message);
      return res.status(503).json({ success: false, message: 'Verification service temporarily unavailable. Please try again.' });
    }

    const brevoApiKey = process.env.BREVO_API_KEY || '';
    const brevoSenderEmail = process.env.BREVO_SENDER_EMAIL || SMTP_USER || 'edictcetmumbai@gmail.com';
    const brevoSenderName = process.env.BREVO_SENDER_NAME || "TCET E-Summit '27";
    const otpSubject = "Your E-Summit '27 Student Verification OTP";
    const otpText = `Your E-Summit '27 student verification OTP is ${otp}. It is valid for 10 minutes.`;
    const otpHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #0E2044; margin-top: 0;">TCET E-Summit '27</h2>
        <p style="color: #374151; font-size: 14px;">Use the OTP below to verify your institutional email (<strong>${emailNorm}</strong>) and unlock student-discounted passes:</p>
        <div style="background: #F7F6F7; border-radius: 10px; padding: 16px; text-align: center; margin: 20px 0;">
          <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #C0202A;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 12px; margin-bottom: 0;">This OTP expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `;

    if (brevoApiKey) {
      try {
        const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoApiKey,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            sender: { name: brevoSenderName, email: brevoSenderEmail },
            to: [{ email: emailNorm }],
            subject: otpSubject,
            textContent: otpText,
            htmlContent: otpHtml,
          }),
        });
        if (!brevoRes.ok) {
          const errBody = await brevoRes.text().catch(() => '');
          throw new Error(`Brevo ${brevoRes.status}: ${errBody}`);
        }
      } catch (mailErr) {
        console.error('[Brevo] Failed to send OTP email:', mailErr.message);
        await deleteEmailOtpRecord(emailNorm).catch(() => { });
        return res.status(502).json({
          success: false,
          message: 'Failed to send verification email. Please try again later.',
        });
      }
    } else if (mailTransporter) {
      try {
        await mailTransporter.sendMail({
          from: SMTP_FROM,
          to: emailNorm,
          subject: otpSubject,
          text: otpText,
          html: otpHtml,
        });
      } catch (mailErr) {
        console.error('[Nodemailer] Failed to send OTP email:', mailErr.message);
        await deleteEmailOtpRecord(emailNorm).catch(() => { });
        return res.status(502).json({
          success: false,
          message: 'Failed to send verification email. Please try again later.',
        });
      }
    } else {
      console.warn('[STUDENT VERIFICATION OTP] BREVO_API_KEY / SMTP not configured.');
      if (process.env.NODE_ENV === 'production') {
        await deleteEmailOtpRecord(emailNorm).catch(() => { });
        return res.status(500).json({
          success: false,
          message: 'Email service is not configured on the server.',
        });
      }
    }

    return res.json({
      success: true,
      message: `Verification OTP has been sent to ${emailNorm}.`,
      expiresInSeconds: 600,
      devOtpPreview: process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
  }
});

// POST /api/eligibility/email/confirm - Verify college email OTP
app.post('/api/eligibility/email/confirm', otpLimiter, async (req, res) => {
  try {
    const clerkUser = await getVerifiedClerkUser(req);
    const { collegeEmail, otp } = req.body;

    if (!collegeEmail || !otp) {
      return res.status(400).json({ success: false, message: 'College email and OTP are required.' });
    }

    const emailNorm = collegeEmail.toLowerCase().trim();
    let result;
    try {
      result = await confirmEmailOtpAtomic(emailNorm, otp.trim());
    } catch (redisErr) {
      console.error('[Redis OTP] Atomic confirm failed:', redisErr.message);
      return res.status(503).json({ success: false, message: 'Verification service temporarily unavailable. Please try again.' });
    }

    const [statusCode, institution] = Array.isArray(result) ? result : ['NOT_FOUND'];

    if (statusCode === 'NOT_FOUND') {
      return res.status(400).json({ success: false, message: 'No pending verification request for this email. Please request a new OTP.' });
    }

    if (statusCode === 'EXPIRED') {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new code.' });
    }

    if (statusCode === 'MAX_ATTEMPTS') {
      return res.status(429).json({ success: false, message: 'Maximum attempts exceeded. Please restart verification.' });
    }

    if (statusCode === 'INVALID') {
      return res.status(400).json({ success: false, message: 'Incorrect OTP. Please check and try again.' });
    }

    // Mark user as verified
    const verificationRecord = {
      status: 'verified',
      method: 'college_email_otp',
      email: emailNorm,
      institution: institution || emailNorm.split('@')[1],
      verifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    eligibilityStore.set(clerkUser.id, verificationRecord);
    await updateUserStudentEligibility(clerkUser.id, verificationRecord, emailNorm);

    return res.json({
      success: true,
      message: 'Student eligibility verified successfully! Student-discounted passes are now unlocked.',
      studentEligibility: verificationRecord
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
  }
});

// POST /api/eligibility/student-id - Submit Student ID evidence (queued via BullMQ)
app.post('/api/eligibility/student-id', async (req, res) => {
  let clerkUser;
  try {
    clerkUser = await getVerifiedClerkUser(req);
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
  }

  try {
    const { collegeName, studentIdNumber, idCardBase64, academicYear, forceManualReview } = req.body;
    const isManualFallback = Boolean(forceManualReview);

    if (typeof collegeName !== 'string' || !collegeName.trim() || !idCardBase64) {
      return res.status(400).json({ success: false, message: 'College name and ID card image are required.' });
    }

    if (!isDBConnected()) {
      return res.status(503).json({ success: false, message: 'Database unavailable. Please try again shortly.' });
    }

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const activeVerification = await Verification.findOne({
      userId: clerkUser.id,
      status: { $in: ['processing', 'analyzing'] },
      updatedAt: { $gte: tenMinutesAgo },
    })
      .select('verificationId status')
      .lean();

    if (activeVerification) {
      return res.status(409).json({
        success: false,
        message: 'A student ID verification is already in progress for your account.',
        verificationId: activeVerification.verificationId,
      });
    }

    const email = getPrimaryEmail(clerkUser) || 'unknown@domain.com';
    const userName = clerkUser.fullName || clerkUser.firstName || email.split('@')[0];
    const verificationId = 'VER-' + crypto.randomBytes(5).toString('hex').toUpperCase();
    const nowIso = new Date().toISOString();
    const cloudinaryAsset = await uploadVerificationDocument(idCardBase64, verificationId);

    try {
      await Verification.create({
        verificationId,
        userId: clerkUser.id,
        userEmail: email,
        userName,
        institution: collegeName.trim(),
        studentIdNumber: studentIdNumber || 'NOT-SPECIFIED',
        academicYear: academicYear || '2026-2027',
        idCardBase64: '',
        idCardPublicId: cloudinaryAsset.publicId,
        idCardResourceType: cloudinaryAsset.resourceType,
        idCardFormat: cloudinaryAsset.format,
        idCardMimeType: cloudinaryAsset.mimeType,
        status: 'processing',
        submittedAt: new Date(),
      });
    } catch (err) {
      await deleteVerificationDocument(cloudinaryAsset).catch((cleanupError) => {
        console.error('[Cloudinary] Failed to remove unlinked student document:', cleanupError.message);
      });
      throw err;
    }

    await updateUserStudentEligibility(
      clerkUser.id,
      {
        status: isManualFallback ? 'pending_manual_review' : 'pending',
        method: isManualFallback ? 'user_requested_manual_review' : 'student_id_upload',
        institution: collegeName,
        verificationId,
        submittedAt: nowIso,
        updatedAt: nowIso,
      },
      email
    );

    if (!isManualFallback) {
      await enqueueVerificationJob(verificationId);
    }
    await delCache('cache:admin:verifications');

    return res.status(202).json({
      success: true,
      studentEligibility: {
        status: isManualFallback ? 'pending_manual_review' : 'pending',
        verificationId,
      },
    });
  } catch (err) {
    if (err instanceof InvalidStudentDocumentError) {
      return res.status(400).json({ success: false, message: err.message });
    }
    console.error('[/api/eligibility/student-id] Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to queue student ID verification: ' + err.message });
  }
});

// ── Admin Authentication Endpoint ─────────────────────────────────────────────

// POST /api/admin/login - Authenticate admin with email & password
app.post('/api/admin/login', strictAuthLimiter, (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    if (email.toLowerCase().trim() !== ADMIN_EMAIL.toLowerCase().trim() || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateAdminToken(email);
    return res.json({
      success: true,
      token,
      email: ADMIN_EMAIL,
      message: 'Admin authenticated successfully.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Authentication error: ' + err.message });
  }
});

// GET /api/admin/verify-token - Verify if admin token is still valid
app.get('/api/admin/verify-token', requireAdminAuth, (req, res) => {
  return res.json({ success: true, email: req.adminUser.email, role: 'admin' });
});

// ── Admin Panel Verification Endpoints ────────────────────────────────────────

// GET /api/admin/verifications - List all submissions for manual review
app.get('/api/admin/verifications', requireAdminAuth, cacheMiddleware(() => 'cache:admin:verifications', 15), async (req, res) => {
  try {
    const list = await Verification.find().sort({ submittedAt: -1 }).lean();
    const verifications = list.map((record) => {
      if (!record.idCardPublicId) return record;
      const { idCardPublicId, idCardResourceType, idCardFormat, ...safeRecord } = record;
      return {
        ...safeRecord,
        idCardBase64: getVerificationDocumentUrl(record, 30 * 60),
      };
    });
    return res.json({
      success: true,
      verifications
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/verifications/:id/review - Approve or reject manual ID submission
app.post('/api/admin/verifications/:id/review', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { action, notes } = req.body; // action: 'approve' | 'reject'

    const record = await Verification.findOne({ verificationId: id });
    if (!record) {
      return res.status(404).json({ success: false, message: 'Verification record not found.' });
    }

    const now = new Date();
    const nowIso = now.toISOString();

    if (action === 'approve') {
      record.status = 'approved';
      record.reviewedAt = now;
      record.reviewNotes = notes || 'Manually approved by administrator';
      await record.save();

      const verifiedRecord = {
        status: 'verified',
        method: 'manual_admin_approved',
        institution: record.institution,
        studentIdNumber: record.studentIdNumber,
        academicYear: record.academicYear,
        verificationId: record.verificationId,
        verifiedAt: nowIso,
        updatedAt: nowIso
      };

      await updateUserStudentEligibility(record.userId, verifiedRecord, record.userEmail);
      await delCache('cache:admin:verifications');

      return res.json({
        success: true,
        message: `Student verification for ${record.userEmail} approved! Student discounts unlocked.`
      });
    } else {
      record.status = 'rejected';
      record.reviewedAt = now;
      record.reviewNotes = notes || 'Rejected by administrator';
      await record.save();

      const rejectedRecord = {
        status: 'rejected',
        method: 'manual_admin_rejected',
        verificationId: record.verificationId,
        reason: notes || 'Student ID was rejected by administrator.',
        updatedAt: nowIso
      };

      await updateUserStudentEligibility(record.userId, rejectedRecord, record.userEmail);
      await delCache('cache:admin:verifications');

      return res.json({
        success: true,
        message: `Student verification for ${record.userEmail} rejected.`
      });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. POST /api/orders - Create a ticket order after server-side validation
// ═══════════════════════════════════════════════════════════════════════════════
app.post('/api/orders', orderLimiter, async (req, res) => {
  try {
    // 1. Authenticate user
    let clerkUser;
    try {
      clerkUser = await getVerifiedClerkUser(req);
    } catch (authErr) {
      return res.status(401).json({ success: false, message: 'Unauthorized: ' + authErr.message });
    }

    const email = getPrimaryEmail(clerkUser);
    if (!email) {
      return res.status(400).json({ success: false, message: 'No verified email found on your account.' });
    }
    const name = clerkUser.fullName || clerkUser.firstName || email.split('@')[0];
    const isTCET = isTCETEmail(email);

    // 2. Identify requested ticket via slug
    const { ticketSlug, idempotencyKey } = req.body;
    if (!ticketSlug) {
      return res.status(400).json({ success: false, message: 'ticketSlug is required.' });
    }

    // 3. Idempotency Check
    if (idempotencyKey && idempotencyStore.has(idempotencyKey)) {
      const existingOrderId = idempotencyStore.get(idempotencyKey);
      const existingOrder = ordersStore.get(existingOrderId);
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          isDuplicate: true,
          order: existingOrder,
          message: 'Retrieved existing order for this idempotency key.'
        });
      }
    }

    // 4. Authoritative Ticket Resolution
    const ticketConfig = tickets.find(t => t.slug === ticketSlug);
    if (!ticketConfig) {
      return res.status(404).json({ success: false, message: `Ticket '${ticketSlug}' not found.` });
    }

    // 5. Server-Side Eligibility Validation
    if (ticketConfig.eligibility.tcetOnly && !isTCET) {
      return res.status(403).json({
        success: false,
        message: 'This pass is exclusively reserved for TCET students with a verified @tcetmumbai.in account.'
      });
    }

    if (isTCET && !ticketConfig.eligibility.tcetOnly) {
      return res.status(403).json({
        success: false,
        message: 'Verified TCET students are entitled to the free TCET Student Pass.'
      });
    }

    if (ticketConfig.requiresStudentVerification) {
      const userEligibility = await resolveUserEligibility(clerkUser.id);
      if (!isTCET && (!userEligibility || userEligibility.status !== 'verified')) {
        return res.status(403).json({
          success: false,
          requireStudentVerification: true,
          message: `The '${ticketConfig.name}' requires verified student eligibility. Please verify your student status first.`
        });
      }
    }

    // 6a. TCET Free Pass: MongoDB only (never call KonfHub for check or booking)
    if (ticketConfig.eligibility.tcetOnly) {
      const normalizedEmail = email.toLowerCase().trim();
      const existingUser = isDBConnected()
        ? await User.findOne({ email: normalizedEmail }).select('passStatus registeredPassSlug orderId').lean()
        : null;

      if (existingUser && existingUser.passStatus === 'registered' && existingUser.registeredPassSlug === ticketConfig.slug) {
        return res.status(200).json({
          success: true,
          alreadyRegistered: true,
          message: `You are already registered with the ${ticketConfig.name}!`,
        });
      }

      const tcetNumericId = extractNumericTicketId(ticketConfig.konfhubTicketId) || KONFHUB_TCET_TICKET_ID || '';
      const orderId = 'ORD-' + crypto.randomBytes(6).toString('hex').toUpperCase();
      const orderRecord = {
        orderId,
        userId: clerkUser.id,
        userEmail: email,
        userName: name,
        ticketSlug: ticketConfig.slug,
        ticketName: ticketConfig.name,
        price: 0,
        currency: ticketConfig.currency,
        status: 'confirmed',
        konfhubTicketId: tcetNumericId,
        createdAt: new Date().toISOString()
      };

      ordersStore.set(orderId, orderRecord);
      if (idempotencyKey) {
        idempotencyStore.set(idempotencyKey, orderId);
      }

      await upsertPassRegistration({
        userId: clerkUser.id,
        userEmail: email,
        userName: name,
        ticketSlug: ticketConfig.slug,
        ticketName: ticketConfig.name,
        konfhubTicketId: tcetNumericId,
        price: 0,
        currency: ticketConfig.currency,
        orderId,
        status: 'registered',
        source: 'mongo_tcet_free',
      });

      return res.status(201).json({
        success: true,
        order: orderRecord,
        message: `Successfully booked ${ticketConfig.name}!`
      });
    }

    // 6. Resolve KonfHub Numeric Ticket ID
    const numericTicketId = extractNumericTicketId(ticketConfig.konfhubTicketId);
    if (!numericTicketId) {
      return res.status(500).json({
        success: false,
        message: `KonfHub configuration for pass '${ticketConfig.name}' is incomplete.`
      });
    }

    // 7. Check Duplicate Registration on KonfHub
    const { alreadyRegistered, data: existingRegData } = await checkExistingKonfHubRegistration(email, numericTicketId);
    if (alreadyRegistered) {
      await upsertPassRegistration({
        userId: clerkUser.id,
        userEmail: email,
        userName: name,
        ticketSlug: ticketConfig.slug,
        ticketName: ticketConfig.name,
        konfhubTicketId: numericTicketId,
        price: ticketConfig.price,
        currency: ticketConfig.currency,
        status: 'registered',
        source: 'konfhub_capture',
        konfhubData: existingRegData,
      });
      return res.status(200).json({
        success: true,
        alreadyRegistered: true,
        message: `You are already registered with the ${ticketConfig.name}!`,
        registrationData: existingRegData
      });
    }

    // 8. Generate Order Record
    const orderId = 'ORD-' + crypto.randomBytes(6).toString('hex').toUpperCase();

    // 9. Invoke KonfHub registration/booking flow for non-TCET passes
    let konfhubResult;
    try {
      konfhubResult = await captureKonfHubTicket(name, email, numericTicketId);
    } catch (konfErr) {
      if (konfErr.status === 409 || (konfErr.message && konfErr.message.toLowerCase().includes('already'))) {
        await upsertPassRegistration({
          userId: clerkUser.id,
          userEmail: email,
          userName: name,
          ticketSlug: ticketConfig.slug,
          ticketName: ticketConfig.name,
          konfhubTicketId: numericTicketId,
          price: ticketConfig.price,
          currency: ticketConfig.currency,
          status: 'registered',
          source: 'konfhub_capture',
          konfhubData: konfErr.konfhubData,
        });
        return res.status(200).json({
          success: true,
          alreadyRegistered: true,
          message: `You are already registered for ${ticketConfig.name}!`,
          registrationData: konfErr.konfhubData
        });
      }

      // If KonfHub rejects capture because this pass requires online payment gateway checkout:
      if (ticketConfig.price > 0) {
        await upsertPassRegistration({
          userId: clerkUser.id,
          userEmail: email,
          userName: name,
          ticketSlug: ticketConfig.slug,
          ticketName: ticketConfig.name,
          konfhubTicketId: numericTicketId,
          price: ticketConfig.price,
          currency: ticketConfig.currency,
          orderId,
          status: 'pending',
          source: 'konfhub_widget',
        });
        const baseWidget = ticketConfig.konfhubWidgetUrl || KONFHUB_DEFAULT_WIDGET_URL;
        const separator = baseWidget.includes('?') ? '&' : '?';
        const checkoutUrl = `${baseWidget}${separator}email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}`;
        return res.status(200).json({
          success: true,
          requiresPaymentGateway: true,
          checkoutUrl,
          ticket: ticketConfig,
          message: 'Opening secure checkout for ' + ticketConfig.name + '...'
        });
      }

      return res.status(502).json({
        success: false,
        message: 'KonfHub booking failed: ' + konfErr.message
      });
    }

    const orderRecord = {
      orderId,
      userId: clerkUser.id,
      userEmail: email,
      userName: name,
      ticketSlug: ticketConfig.slug,
      ticketName: ticketConfig.name,
      price: ticketConfig.price,
      currency: ticketConfig.currency,
      status: 'confirmed',
      konfhubTicketId: numericTicketId,
      konfhubResult,
      createdAt: new Date().toISOString()
    };

    ordersStore.set(orderId, orderRecord);
    if (idempotencyKey) {
      idempotencyStore.set(idempotencyKey, orderId);
    }

    await upsertPassRegistration({
      userId: clerkUser.id,
      userEmail: email,
      userName: name,
      ticketSlug: ticketConfig.slug,
      ticketName: ticketConfig.name,
      konfhubTicketId: numericTicketId,
      price: ticketConfig.price,
      currency: ticketConfig.currency,
      orderId,
      status: 'registered',
      source: 'konfhub_capture',
      konfhubData: konfhubResult,
    });

    return res.status(201).json({
      success: true,
      order: orderRecord,
      message: `Successfully booked ${ticketConfig.name}!`
    });

  } catch (err) {
    console.error('[/api/orders] Unexpected error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error processing order.' });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. GET /api/orders/:id - Retrieve order details
// ═══════════════════════════════════════════════════════════════════════════════
app.get('/api/orders/:id', cacheMiddleware(async (req) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const tokenHash = crypto.createHash('sha256').update(auth.slice(7)).digest('hex').slice(0, 16);
  return `cache:order:${req.params.id}:auth=${tokenHash}`;
}, 60),
  async (req, res) => {
    try {
      const clerkUser = await getVerifiedClerkUser(req);
      const order = ordersStore.get(req.params.id);

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      // Ownership check
      if (order.userId !== clerkUser.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: You do not own this order.' });
      }

      return res.json({ success: true, order });
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
    }
  });

// GET /api/my-tickets - Return passes registered to the authenticated user
app.get('/api/my-tickets', async (req, res) => {
  let clerkUser;
  try {
    clerkUser = await getVerifiedClerkUser(req);
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
  }

  const email = getPrimaryEmail(clerkUser);
  if (!email) {
    return res.status(400).json({ success: false, message: 'No verified email found on your account.' });
  }

  try {
    if (!isDBConnected()) {
      return res.json({ success: true, data: [] });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail })
      .select('passStatus isRegistered registeredPass registeredPassSlug konfhubTicketId orderId')
      .lean();

    if (!user || user.passStatus !== 'registered' || !user.registeredPass) {
      return res.json({ success: true, data: [] });
    }

    const ticket = tickets.find((item) => item.slug === user.registeredPassSlug);
    return res.json({
      success: true,
      data: [
        {
          _id: String(user._id),
          ticketSlug: user.registeredPassSlug || ticket?.slug || '',
          ticketName: user.registeredPass || ticket?.name || 'Registered Pass',
          price: ticket?.price ?? null,
          currency: ticket?.currency || 'INR',
          status: 'active',
        },
      ],
    });
  } catch (err) {
    console.error('[/api/my-tickets] Failed to load registered passes:', err);
    return res.status(502).json({ success: false, message: 'Unable to load registered passes right now.' });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// Legacy POST /api/registrations (Retained for backward compatibility)
// ═══════════════════════════════════════════════════════════════════════════════
app.post('/api/registrations', orderLimiter, async (req, res) => {
  try {
    let clerkUser;
    try {
      clerkUser = await getVerifiedClerkUser(req);
    } catch (authErr) {
      return res.status(401).json({ success: false, message: 'Unauthorized: ' + authErr.message });
    }

    const email = getPrimaryEmail(clerkUser);
    if (!email) {
      return res.status(400).json({ success: false, message: 'No verified email found on Clerk account.' });
    }

    const name = clerkUser.fullName || clerkUser.firstName || email.split('@')[0];

    // Non-TCET: route them to the new custom ticketing catalogue
    if (!isTCETEmail(email)) {
      return res.status(200).json({
        success: true,
        isTCET: false,
        action: 'CUSTOM_TICKET_CATALOGUE',
        message: 'Please choose your pass from our custom ticket catalogue.'
      });
    }

    // TCET Free Pass: check and log in MongoDB only (skip KonfHub)
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = isDBConnected()
      ? await User.findOne({ email: normalizedEmail }).select('passStatus registeredPassSlug').lean()
      : null;

    if (existingUser && existingUser.passStatus === 'registered' && existingUser.registeredPassSlug === 'tcet-student-pass') {
      return res.status(200).json({
        success: true,
        isTCET: true,
        alreadyRegistered: true,
        message: 'You are already registered with a TCET free pass!',
      });
    }

    const tcetOrderId = 'ORD-' + crypto.randomBytes(6).toString('hex').toUpperCase();
    await upsertPassRegistration({
      userId: clerkUser.id,
      userEmail: email,
      userName: name,
      ticketSlug: 'tcet-student-pass',
      ticketName: 'TCET Student Pass',
      konfhubTicketId: KONFHUB_TCET_TICKET_ID || '',
      price: 0,
      currency: 'INR',
      orderId: tcetOrderId,
      status: 'registered',
      source: 'mongo_tcet_free',
    });

    return res.status(201).json({
      success: true,
      isTCET: true,
      alreadyRegistered: false,
      message: "Successfully registered for E-Summit '27 with your TCET free pass!",
    });

  } catch (err) {
    console.error('[/api/registrations] Unexpected error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// ── Team (C-Suite / D-Suite / Core) ───────────────────────────────────────────
// Persisted to Server/data/team.json. NOTE: on hosts with an ephemeral disk
// (Render free, etc.) this resets on redeploy; swap for a DB when available.
const TEAM_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'team.json');
const TEAM_TIERS = ['c', 'd', 'core'];

// File shape: { members: [...], layout: 'cards' | 'lineup' }. (Older files were a bare array.)
function readTeamFile() {
  try {
    const d = JSON.parse(fs.readFileSync(TEAM_FILE, 'utf8'));
    if (Array.isArray(d)) return { members: d, layout: 'cards' };
    return { members: Array.isArray(d.members) ? d.members : [], layout: d.layout === 'lineup' ? 'lineup' : 'cards' };
  } catch { return { members: [], layout: 'cards' }; }
}
let teamStore = readTeamFile();
let teamMediaCache = new Map();
let teamPublicCache = { members: [], layout: 'cards', etag: '""' };

function parseDataImage(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const buffer = Buffer.from(match[2], 'base64');
  const etag = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 12);
  return { buffer, contentType: match[1], etag };
}

function rebuildTeamArtifacts() {
  const nextMedia = new Map();
  const publicMembers = teamStore.members.map((m) => {
    const copy = { ...m };
    for (const kind of ['photo', 'body']) {
      const parsed = parseDataImage(m[kind]);
      if (parsed) {
        nextMedia.set(`${m.id}:${kind}`, parsed);
        copy[kind] = `/api/team/media/${encodeURIComponent(m.id)}/${kind}?v=${parsed.etag}`;
      }
    }
    return copy;
  });
  const payload = { members: publicMembers, layout: teamStore.layout };
  const payloadEtag = `"${crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16)}"`;
  teamMediaCache = nextMedia;
  teamPublicCache = { ...payload, etag: payloadEtag };
}
rebuildTeamArtifacts();

function sanitizeMember(m) {
  const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const tier = TEAM_TIERS.includes(m?.tier) ? m.tier : null;
  const name = str(m?.name, 80);
  if (!tier || !name) return null;
  const img = (v, max) =>
    typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(v) && v.length < max ? v : '';
  const photo = img(m.photo, 400_000);
  const body = img(m.body, 1_200_000); // full-body cut-out for the lineup layout
  return {
    id: str(m.id, 64) || crypto.randomUUID(),
    tier,
    name,
    role: str(m.role, 60),
    email: str(m.email, 120),
    phone: str(m.phone, 30),
    photo,
    body,
  };
}

// GET /api/team - public (?format=urls returns lightweight metadata + cacheable media URLs)
app.get('/api/team', (req, res) => {
  if (req.query.format === 'urls') {
    res.setHeader('ETag', teamPublicCache.etag);
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    if (req.headers['if-none-match'] === teamPublicCache.etag) {
      return res.status(304).end();
    }
    return res.json({ success: true, members: teamPublicCache.members, layout: teamPublicCache.layout });
  }
  return res.json({ success: true, members: teamStore.members, layout: teamStore.layout });
});

// GET /api/team/media/:id/:kind - binary cached member image (photo or body cutout)
app.get('/api/team/media/:id/:kind', (req, res) => {
  const { id, kind } = req.params;
  if (kind !== 'photo' && kind !== 'body') {
    return res.status(400).json({ success: false, message: 'Invalid media kind.' });
  }
  const entry = teamMediaCache.get(`${id}:${kind}`);
  if (!entry) {
    return res.status(404).json({ success: false, message: 'Team media not found.' });
  }
  const etagHeader = `"${entry.etag}"`;
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('ETag', etagHeader);
  res.setHeader(
    'Cache-Control',
    req.query.v === entry.etag ? 'public, max-age=31536000, immutable' : 'public, max-age=300'
  );
  if (req.headers['if-none-match'] === etagHeader) {
    return res.status(304).end();
  }
  res.type(entry.contentType).send(entry.buffer);
});

// PUT /api/admin/team - replace the whole list (admin only)
app.put('/api/admin/team', requireAdminAuth, (req, res) => {
  try {
    const incoming = req.body?.members;
    if (!Array.isArray(incoming) || incoming.length > 300) {
      return res.status(400).json({ success: false, message: 'members must be an array (max 300).' });
    }
    const clean = incoming.map(sanitizeMember).filter(Boolean);
    const layout = req.body?.layout === 'lineup' ? 'lineup' : req.body?.layout === 'cards' ? 'cards' : teamStore.layout;
    teamStore = { members: clean, layout };
    rebuildTeamArtifacts();
    try {
      fs.mkdirSync(path.dirname(TEAM_FILE), { recursive: true });
      fs.writeFileSync(TEAM_FILE, JSON.stringify(teamStore));
    } catch (e) {
      console.warn('[team] could not persist to disk:', e.message);
    }
    return res.json({ success: true, count: clean.length, layout });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to save team: ' + err.message });
  }
});

// ── Sync signed-in user into MongoDB users collection ─────────────────────────
app.post('/api/users/sync', async (req, res) => {
  try {
    const clerkUser = await getVerifiedClerkUser(req);
    const email = getPrimaryEmail(clerkUser);
    if (!email) {
      return res.status(400).json({ success: false, message: 'No verified email found on Clerk account.' });
    }
    const name = clerkUser.fullName || clerkUser.firstName || email.split('@')[0];
    const user = await syncSignedInUser({
      userId: clerkUser.id,
      email,
      name,
      isTCET: isTCETEmail(email),
    });
    return res.json({ success: true, dbConnected: isDBConnected(), user });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
  }
});

// ── Get current user's pass registration status from users collection ─────────
app.get('/api/registrations/me', async (req, res) => {
  try {
    const clerkUser = await getVerifiedClerkUser(req);
    const email = getPrimaryEmail(clerkUser);
    if (!isDBConnected()) {
      return res.json({ success: true, dbConnected: false, user: null });
    }
    const user = await User.findOne({
      $or: [
        { clerkId: clerkUser.id },
        { userId: clerkUser.id },
        ...(email ? [{ email: email.toLowerCase() }] : []),
      ],
    });
    return res.json({ success: true, dbConnected: true, user });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized: ' + err.message });
  }
});

// ── KonfHub Webhook (updates paid pass status to 'registered' in MongoDB) ─────
app.post('/api/webhooks/konfhub', async (req, res) => {
  try {
    const webhookSecret = process.env.KONFHUB_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('[webhook] KONFHUB_WEBHOOK_SECRET is not set — rejecting');
      return res.status(503).json({ success: false, message: 'Webhook not configured.' });
    }
    const provided = Buffer.from(String(req.query.secret || req.headers['x-konfhub-secret'] || ''));
    const expected = Buffer.from(webhookSecret);
    const valid = provided.length === expected.length && crypto.timingSafeEqual(provided, expected);
    if (!valid) {
      return res.status(401).json({ success: false, message: "invalid webhook secret" });
    }
    const payload = req.body || {};
    const attendee = payload.Data?.['Attendee Details'] || payload.data?.attendee_details || {};
    const eventType = String(payload['Event Type'] || '').toLowerCase().trim();
    const paymentStatus = String(
      payload.paymentStatus ||
      payload.payment_status ||
      payload.status ||
      payload.event ||
      payload.event_type ||
      eventType ||
      payload.data?.payment_status ||
      payload.data?.paymentStatus ||
      payload.data?.status ||
      payload.data?.event ||
      ''
    ).toLowerCase().trim();
    const SUCCESS = [
      'success',
      'successful',
      'paid',
      'completed',
      'captured',
      'confirmed',
      'registration',
      'registration_success',
      'registration.success',
      'ticket.registered',
      'free',
    ];
    if (paymentStatus && !SUCCESS.some((s) => paymentStatus.includes(s))) {
      console.warn('[Webhook] Ignoring non success event:', paymentStatus, 'keys:', Object.keys(payload));
      return res.json({ success: true, ignored: true });
    }
    const email = (
      attendee['Email Address'] ||
      attendee['Buyer Email'] ||
      payload.email ||
      payload.email_id ||
      payload.attendee_email ||
      payload.data?.email ||
      payload.data?.email_id ||
      ''
    ).toString().trim().toLowerCase();

    const rawTicketId =
      attendee.ticket_id ||
      attendee['Ticket Details']?.['Ticket Id'] ||
      payload.ticket_id ||
      payload.ticketId ||
      payload.data?.ticket_id ||
      payload.data?.ticketId ||
      '';
    const numericId = extractNumericTicketId(String(rawTicketId));

    const ticketNameFromPayload = String(
      attendee['Ticket Details']?.['Ticket Name'] ||
      payload.ticket_name ||
      payload.ticketName ||
      payload.data?.ticket_name ||
      ''
    ).trim();

    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const payloadNameNorm = norm(ticketNameFromPayload);

    const matchedTicket =
      (numericId && tickets.find((t) => extractNumericTicketId(t.konfhubTicketId) === numericId)) ||
      (payloadNameNorm && tickets.find((t) => norm(t.name) === payloadNameNorm)) ||
      (payloadNameNorm && tickets.find((t) => payloadNameNorm.includes(norm(t.name)) || norm(t.name).includes(payloadNameNorm))) ||
      null;

    if (!email || !matchedTicket) {
      console.warn('[Webhook] Could not match email or ticket:', { email: Boolean(email), ticketNameFromPayload, numericId });
    }

    if (email && matchedTicket) {
      const resolvedTicketId = numericId || extractNumericTicketId(matchedTicket.konfhubTicketId);
      await upsertPassRegistration({
        userEmail: email,
        userName: attendee.Name || attendee['Buyer Name'] || payload.name || payload.attendee_name || payload.data?.name || '',
        ticketSlug: matchedTicket.slug,
        ticketName: matchedTicket.name,
        konfhubTicketId: resolvedTicketId,
        orderId: attendee['Booking Id'] || undefined,
        price: attendee['Ticket Details']?.['Ticket Price'] ?? matchedTicket.price,
        currency: attendee['Amount Details']?.Currency || matchedTicket.currency,
        status: 'registered',
        source: 'konfhub_webhook',
        konfhubData: payload,
      });
      console.log(`[Webhook] Registered ${email} for ${matchedTicket.name} (${matchedTicket.slug})`);
    }

    return res.json({ success: true });
  } catch (err) {
    console.error('[/api/webhooks/konfhub] Error:', err);
    return res.status(500).json({ success: false, message: 'Webhook processing failed.' });
  }
});

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'esummit-backend',
    dbConnected: isDBConnected(),
    catalogueCount: tickets.length,
    timestamp: new Date().toISOString()
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
connectDB().finally(() => {
  app.listen(PORT, () => {
    console.log(`E-Summit backend running on http://localhost:${PORT}`);
    console.log(`   KonfHub Event ID : ${KONFHUB_EVENT_ID}`);
    console.log(`   TCET Ticket ID   : ${KONFHUB_TCET_TICKET_ID}`);
    console.log(`   Registered Passes: ${tickets.length}`);
  });
});
