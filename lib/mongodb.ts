import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error(
    "MONGODB_URI is not defined. Add it to your .env.local file (e.g. mongodb://127.0.0.1:27017/cineholic)."
  );
}

const MONGODB_URI: string = uri;

// Cache the connection across hot reloads in development
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithMongo = globalThis as unknown as { mongoose?: MongooseCache };

const cached: MongooseCache =
  globalWithMongo.mongoose ?? (globalWithMongo.mongoose = { conn: null, promise: null });

async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectToDatabase;