import mongoose from "mongoose";

let connectionPromise: Promise<typeof mongoose> | null = null;

export function connectDb(uri?: string): Promise<typeof mongoose> {
  if (connectionPromise) {
    return connectionPromise;
  }

  const mongoUri = uri ?? process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error(
      "MongoDB URI is required. Set MONGODB_URI env var or pass uri argument."
    );
  }

  connectionPromise = mongoose.connect(mongoUri);
  return connectionPromise;
}

export function disconnectDb(): Promise<void> {
  connectionPromise = null;
  return mongoose.disconnect();
}
