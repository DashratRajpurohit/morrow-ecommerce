import { getServers, setServers } from "node:dns";
import { isIP } from "node:net";
import mongoose from "mongoose";

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cache = global.mongooseCache ?? { connection: null, promise: null };
global.mongooseCache = cache;

function configureMongoDns() {
  const configuredServers = process.env.MONGODB_DNS_SERVERS?.split(",").map((server) => server.trim());
  if (!configuredServers) return;
  if (configuredServers.length === 0 || configuredServers.some((server) => !server || isIP(server) === 0)) {
    throw new Error("MONGODB_DNS_SERVERS must contain comma-separated DNS server IP addresses.");
  }

  const currentServers = getServers();
  if (
    currentServers.length === configuredServers.length &&
    currentServers.every((server, index) => server === configuredServers[index])
  ) return;
  setServers(configuredServers);
}

export async function connectToDatabase() {
  if (cache.connection) return cache.connection;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  if (!cache.promise) {
    configureMongoDns();
    cache.promise = mongoose.connect(uri, { bufferCommands: false });
  }
  try {
    cache.connection = await cache.promise;
    return cache.connection;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}
