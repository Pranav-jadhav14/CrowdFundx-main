/**
 * MongoDB Atlas connection for Next.js (App Router).
 * Reuses one client in development to avoid exhausting connections during HMR.
 *
 * @see https://www.mongodb.com/docs/drivers/node/current/
 */

import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error(
    "MONGODB_URI is missing. Add it to .env.local (see project README or docs)."
  );
}

/** @type {import("mongodb").MongoClient | undefined} */
let client;

/** @type {Promise<import("mongodb").MongoClient> | undefined} */
let clientPromise;

if (process.env.NODE_ENV === "development") {
  const globalWithMongo = globalThis;

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export default clientPromise;

/**
 * Returns the `crowdfundx` database handle (reuse for your app).
 * @returns {Promise<import("mongodb").Db>}
 */
export async function getCrowdfundxDb() {
  const mongoClient = await clientPromise;
  return mongoClient.db("crowdfundx");
}
