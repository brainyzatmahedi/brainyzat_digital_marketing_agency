import mongoose from "mongoose";

type ConnectionCache = { pending: Promise<typeof mongoose> | null };
const shared = globalThis as typeof globalThis & {
  brainyZatMongo?: ConnectionCache;
};
const cache = (shared.brainyZatMongo ??= { pending: null });

export function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MongoDB is not configured");
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);

  cache.pending ??= mongoose
    .connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    })
    .finally(() => {
      cache.pending = null;
    });

  return cache.pending;
}
