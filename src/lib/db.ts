import type { Db } from "mongodb";

import clientPromise from "@/lib/mongodb";

const dbName = process.env.MONGODB_DB ?? "next_blog";

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}

