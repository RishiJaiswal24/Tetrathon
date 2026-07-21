import mongoose from "mongoose";

/**
 * Reusable MongoDB connection.
 *
 * Persistence in this app is best-effort: every caller of connectDB() is
 * expected to catch failures and continue without breaking the core
 * (non-DB) features like the credit scorer or Finley chat. This lets the
 * app run locally even before MONGODB_URI is configured.
 *
 * Uses a global cache so repeated calls (and Next.js dev-mode hot reloads)
 * reuse a single connection instead of opening a new one per request.
 */

const MONGODB_URI = process.env.MONGODB_URI;
const DATABASE_NAME = process.env.DATABASE_NAME || "fintech_prototype";

let cached = global._mongooseCache;
if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not set. Add it to your .env.local file to enable database features (auth persistence, history, etc). See .env.example."
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        dbName: DATABASE_NAME,
        bufferCommands: false,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((err) => {
        // Reset the cached promise so the next call retries the connection
        // instead of permanently failing for the lifetime of the process.
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectDB;
