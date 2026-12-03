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
  },
  {
    collection: 'users',
    strict: false,
    timestamps: true,
  }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema, 'users');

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
  status = 'registered',
}) {
  if (!isDBConnected() || !userEmail || !ticketSlug) return null;

  const normalizedEmail = userEmail.toLowerCase().trim();
  const isRegistered = status === 'registered';

  const update = {
    email: normalizedEmail,
    isRegistered,
    passStatus: status,
    registeredPass: ticketName,
    registeredPassSlug: ticketSlug,
    ...(userId ? { clerkId: userId, userId } : {}),
    ...(userName ? { name: userName } : {}),
    ...(konfhubTicketId ? { konfhubTicketId: String(konfhubTicketId) } : {}),
    ...(orderId ? { orderId } : {}),
    ...(isRegistered ? { registeredAt: new Date() } : {}),
  };

  const filter = userId
    ? { $or: [{ email: normalizedEmail }, { clerkId: userId }, { userId }] }
    : { email: normalizedEmail };

  try {
    return await User.findOneAndUpdate(
      filter,
      { $set: update },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (err) {
    console.error('[MongoDB] Failed to update users collection:', err.message);
    return null;
  }
}
