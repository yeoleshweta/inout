import "server-only";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function ensureUserRecord(user: { id: string; email: string }) {
  await db.insert(users).values({ id: user.id, email: user.email }).onConflictDoNothing();
}