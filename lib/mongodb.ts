import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "sda_azumini";

let clientPromise: Promise<MongoClient> | undefined;

export async function getDatabase() {
  if (!uri) throw new Error("MONGODB_URI is not configured");
  if (!clientPromise) clientPromise = new MongoClient(uri).connect();
  return (await clientPromise).db(dbName);
}
