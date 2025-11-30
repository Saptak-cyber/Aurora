import { ObjectId } from "mongodb";

import { getDb } from "@/lib/db";

export type UserDocument = {
  _id?: ObjectId;
  name: string;
  email: string;
  hashedPassword: string;
  bio?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  bio?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
};

export async function getUsersCollection() {
  const db = await getDb();
  return db.collection<UserDocument>("users");
}

export async function getUserByEmail(email: string) {
  const users = await getUsersCollection();
  return users.findOne({ email: email.toLowerCase() });
}

export async function getUserById(id: string) {
  const users = await getUsersCollection();
  return users.findOne({ _id: new ObjectId(id) });
}

export async function createUser({
  name,
  email,
  hashedPassword,
}: {
  name: string;
  email: string;
  hashedPassword: string;
}) {
  const users = await getUsersCollection();
  const now = new Date();

  const result = await users.insertOne({
    name,
    email: email.toLowerCase(),
    hashedPassword,
    createdAt: now,
    updatedAt: now,
  });

  return result.insertedId;
}

export function mapUser(document: UserDocument): SafeUser {
  return {
    id: document._id!.toHexString(),
    name: document.name,
    email: document.email,
    bio: document.bio,
    image: document.image,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

