import mongoose from "mongoose";

/**
 * Reusable MongoDB (Mongoose) connection.
 * Serverless functions and dev hot reloads re-evaluate modules, so the
 * connection promise is cached on globalThis to avoid exhausting the pool.
 */

export class DatabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _hepatoMongoose: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis._hepatoMongoose ?? {
  conn: null,
  promise: null,
};
globalThis._hepatoMongoose = cache;

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || uri.includes("<username>")) {
    throw new DatabaseConfigError(
      "Database is not configured. Set MONGODB_URI in web_app/.env.local."
    );
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 6000,
        dbName: process.env.MONGODB_DB_NAME?.trim() || undefined,
      })
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
