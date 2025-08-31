import { db } from "./db";
import { creations, users } from "./schema";
import { eq } from "drizzle-orm";

export async function createUser({
  id,
  name,
  email,
}: {
  id: string;
  name: string;
  email: string;
}) {
  return db.insert(users).values({ id, name, email});
}

export async function addCreation({
  userId,
  imageUrl,
}: {
  userId: string;
  imageUrl: string;
}) {
  return db.insert(creations).values({ userId, imageUrl });
}

export async function listCreationsByUser(userId: string) {
  return db.select().from(creations).where(eq(creations.userId, userId));
}
