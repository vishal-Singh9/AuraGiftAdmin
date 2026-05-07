import mongoose from "mongoose";
import { getMongoUri } from "@/lib/env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & {
  _giftAdminMongoose?: MongooseCache;
};

let cached: MongooseCache = globalForMongoose._giftAdminMongoose ?? {
  conn: null,
  promise: null,
};

if (!globalForMongoose._giftAdminMongoose) {
  globalForMongoose._giftAdminMongoose = cached;
}

async function connectToDatabase() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Use the same URI as gift/ and giftshop/.",
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
    } as const;

    cached.promise = mongoose.connect(uri, opts).then((m) => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectToDatabase;
