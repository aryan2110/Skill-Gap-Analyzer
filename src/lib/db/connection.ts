import mongoose from "mongoose";
import { getServerEnv, requireMongoConfig } from "@/lib/env";

declare global {
  var __mongooseConnPromise: Promise<typeof mongoose> | undefined;
}

export async function connectToMongo(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const { uri, dbName } = requireMongoConfig();

  if (!global.__mongooseConnPromise) {
    global.__mongooseConnPromise = mongoose.connect(uri, {
      dbName,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8_000,
    });
  }

  try {
    return await global.__mongooseConnPromise;
  } catch (err) {
    global.__mongooseConnPromise = undefined;
    throw err;
  }
}

export async function checkMongoHealth(): Promise<{
  configured: boolean;
  connected: boolean;
}> {
  const env = getServerEnv();
  const configured = Boolean(env.MONGODB_URI && !env.MONGODB_URI.includes("<username>"));
  if (!configured) {
    return { configured: false, connected: false };
  }
  try {
    if (mongoose.connection.readyState === 1) {
      return { configured: true, connected: true };
    }
    await connectToMongo();
    return { configured: true, connected: Number(mongoose.connection.readyState) === 1 };
  } catch {
    return { configured: true, connected: false };
  }
}
