import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    clerkId: { type: String, index: true },
    userId: { type: String, index: true },
    email: { type: String, lowercase: true, trim: true, index: true },
    name: { type: String, default: '' },
    isRegistered: { type: Boolean, default: false, index: true },
    passStatus: {
      type: String,
      enum: ['none', 'pending', 'registered', 'failed'],
      default: 'none',
    },
    registeredPass: { type: String, default: '' },
    registeredPassSlug: { type: String, default: '' },
    konfhubTicketId: { type: String, default: '' },
    orderId: { type: String, default: '' },
    registeredAt: { type: Date },
    studentEligibility: {
      type: mongoose.Schema.Types.Mixed,
      default: { status: 'unverified' },
    },
  },
  {
    collection: 'users',
    strict: false,
    timestamps: true,
  }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema, 'users');

const passRegistrationSchema = new mongoose.Schema(
  {
    userId: { type: String, default: '', index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    userName: { type: String, default: '' },
    ticketSlug: { type: String, required: true },
    ticketName: { type: String, default: '' },
    konfhubTicketId: { type: String, default: '' },
    orderId: { type: String, default: '' },
    price: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['pending', 'registered', 'failed'],
      default: 'pending',
      index: true,
    },
    source: { type: String, default: '' },
    konfhubData: { type: mongoose.Schema.Types.Mixed, default: null },
    registeredAt: { type: Date, default: null },
  },
  {
    collection: 'passregistrations',
    timestamps: true,
  }
);

passRegistrationSchema.index({ email: 1, ticketSlug: 1 }, { unique: true });

export const PassRegistration =
  mongoose.models.PassRegistration ||
  mongoose.model('PassRegistration', passRegistrationSchema, 'passregistrations');

const verificationSchema = new mongoose.Schema(
  {
    verificationId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, lowercase: true, trim: true, default: '' },
    userName: { type: String, default: '' },
    institution: { type: String, required: true },
    studentIdNumber: { type: String, default: 'NOT-SPECIFIED' },
    academicYear: { type: String, default: '2026-2027' },
    status: {
      type: String,
      enum: ['processing', 'analyzing', 'pending_manual_review', 'approved', 'rejected'],
      default: 'processing',
      index: true,
    },
    tag: { type: String, default: null },
    confidenceScore: { type: Number, default: null },
    flaggedSuspicious: { type: Boolean, default: false },
    suspicionReason: { type: String, default: null },
    aiAnalysis: { type: mongoose.Schema.Types.Mixed, default: null },
    idCardBase64: { type: String, default: '' },
    idCardPublicId: { type: String, default: '' },
    idCardResourceType: { type: String, default: '' },
    idCardFormat: { type: String, default: '' },
    idCardMimeType: { type: String, default: '' },
    submittedAt: { type: Date, default: Date.now, index: true },
    reviewedAt: { type: Date, default: null },
    reviewNotes: { type: String, default: null },
  },
  {
    collection: 'verifications',
    timestamps: true,
  }
);

export const Verification =
  mongoose.models.Verification || mongoose.model('Verification', verificationSchema, 'verifications');

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('[MongoDB] MONGODB_URI not set — users collection will not be updated.');
    return false;
  }

  try {
    await mongoose.connect(uri);
    console.log('[MongoDB] Connected successfully.');
    return true;
  } catch (err) {
    console.error('[MongoDB] Connection failed:', err.message);
    return false;
  }
}

export async function syncSignedInUser({ userId, email, name, isTCET = false }) {
  if (!isDBConnected() || !email) return null;

  const normalizedEmail = email.toLowerCase().trim();
  const filter = userId
    ? { $or: [{ email: normalizedEmail }, { clerkId: userId }, { userId }] }
    : { email: normalizedEmail };

  try {
    return await User.findOneAndUpdate(
      filter,
      {
        $set: {
          email: normalizedEmail,
          ...(userId ? { clerkId: userId, userId } : {}),
          ...(name ? { name } : {}),
          isTCET,
          lastLoginAt: new Date(),
        },
        $setOnInsert: {
          isRegistered: false,
          passStatus: 'none',
          registeredPass: '',
          registeredPassSlug: '',
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    console.error('[MongoDB] Failed to sync signed-in user:', err.message);
    return null;
  }
}

export async function upsertPassRegistration({
  userId,
  userEmail,
  userName,
  ticketSlug,
  ticketName,
  konfhubTicketId,
  orderId,
  price = 0,
  currency = 'INR',
  status = 'registered',
  source = '',
  konfhubData = null,
}) {
  if (!isDBConnected() || !userEmail || !ticketSlug) return null;

  const normalizedEmail = userEmail.toLowerCase().trim();
  const isRegistered = status === 'registered';
  const registeredAt = isRegistered ? new Date() : null;
  const passUpdate = {
    email: normalizedEmail,
    ticketSlug,
    status,
    price,
    currency,
    source,
    konfhubData,
    registeredAt,
    ...(userId ? { userId } : {}),
    ...(userName ? { userName } : {}),
    ...(ticketName ? { ticketName } : {}),
    ...(konfhubTicketId ? { konfhubTicketId: String(konfhubTicketId) } : {}),
    ...(orderId ? { orderId } : {}),
  };
  const passFilter = userId
    ? { $or: [{ email: normalizedEmail, ticketSlug }, { userId, ticketSlug }] }
    : { email: normalizedEmail, ticketSlug };
  const userFilter = userId
    ? { $or: [{ email: normalizedEmail }, { clerkId: userId }, { userId }] }
    : { email: normalizedEmail };

  let registration;
  try {
    registration = await PassRegistration.findOneAndUpdate(
      passFilter,
      { $set: passUpdate },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    console.error('[MongoDB] Failed to save pass registration:', err.message);
    return null;
  }

  try {
    await User.findOneAndUpdate(
      userFilter,
      {
        $set: {
          email: normalizedEmail,
          isRegistered,
          passStatus: status,
          registeredPass: ticketName,
          registeredPassSlug: ticketSlug,
          ...(userId ? { clerkId: userId, userId } : {}),
          ...(userName ? { name: userName } : {}),
          ...(konfhubTicketId ? { konfhubTicketId: String(konfhubTicketId) } : {}),
          ...(orderId ? { orderId } : {}),
          ...(isRegistered ? { registeredAt } : {}),
        },
        $setOnInsert: {
          studentEligibility: { status: 'unverified' },
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    console.error('[MongoDB] Pass saved but failed to update user summary:', err.message);
  }

  return registration;
}

export async function getUserPassRegistrations({ userId, email }) {
  if (!isDBConnected()) return null;

  const normalizedEmail = email ? email.toLowerCase().trim() : '';
  const identities = [
    ...(userId ? [{ userId }] : []),
    ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
  ];
  if (identities.length === 0) return [];

  try {
    const registrations = await PassRegistration.find({
      status: 'registered',
      $or: identities,
    })
      .sort({ registeredAt: -1 })
      .lean();

    const legacyUser = await User.findOne({ $or: identities })
      .select('email userId clerkId name isRegistered passStatus registeredPass registeredPassSlug konfhubTicketId orderId registeredAt')
      .lean();
    if (
      legacyUser?.isRegistered &&
      legacyUser.passStatus === 'registered' &&
      legacyUser.registeredPassSlug &&
      !registrations.some((registration) => registration.ticketSlug === legacyUser.registeredPassSlug)
    ) {
      registrations.push({
        _id: `legacy-${legacyUser.registeredPassSlug}`,
        userId: legacyUser.userId || legacyUser.clerkId || userId || '',
        email: legacyUser.email || normalizedEmail,
        userName: legacyUser.name || '',
        ticketSlug: legacyUser.registeredPassSlug,
        ticketName: legacyUser.registeredPass || '',
        konfhubTicketId: legacyUser.konfhubTicketId || '',
        orderId: legacyUser.orderId || '',
        price: null,
        currency: '',
        status: 'registered',
        registeredAt: legacyUser.registeredAt || null,
      });
    }

    return registrations;
  } catch (err) {
    console.error('[MongoDB] Failed to read registered passes:', err.message);
    throw err;
  }
}

export async function getUserStudentEligibility(userId) {
  if (!isDBConnected() || !userId) return { status: 'unverified' };

  try {
    const user = await User.findOne({ $or: [{ clerkId: userId }, { userId }] })
      .select('studentEligibility')
      .lean();
    return user?.studentEligibility || { status: 'unverified' };
  } catch (err) {
    console.error('[MongoDB] Failed to read user studentEligibility:', err.message);
    return { status: 'unverified' };
  }
}

export async function updateUserStudentEligibility(userId, studentEligibility, email) {
  if (!isDBConnected() || !userId) return null;

  const normalizedEmail = email ? email.toLowerCase().trim() : '';
  const filter = normalizedEmail
    ? { $or: [{ email: normalizedEmail }, { clerkId: userId }, { userId }] }
    : { $or: [{ clerkId: userId }, { userId }] };

  const setFields = {
    clerkId: userId,
    userId,
    studentEligibility,
    ...(normalizedEmail ? { email: normalizedEmail } : {}),
  };

  try {
    return await User.findOneAndUpdate(
      filter,
      { $set: setFields },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    console.error('[MongoDB] Failed to update user studentEligibility:', err.message);
    return null;
  }
}
