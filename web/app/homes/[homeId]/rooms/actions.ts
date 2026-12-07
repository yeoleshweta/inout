"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { count, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { rooms } from "@/lib/db/schema";
import { ensureUserRecord } from "@/lib/db/users";
import { getOwnedHome, getSignedInUser } from "@/lib/homes/access";

export type AddRoomState = { error?: string; added?: string };

export async function addRoom(
  homeId: string,
  _prev: AddRoomState,
  formData: FormData,
): Promise<AddRoomState> {
  const { user } = await getSignedInUser();
  if (!user || !user.email) redirect("/signin");

  const home = await getOwnedHome(homeId, user.id);
  if (!home) return { error: "We couldn't find that home." };

  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (!name) return { error: "Give the room a name, like Kitchen." };
  if (name.length > 60) return { error: "Keep the room name under 60 characters." };

  await ensureUserRecord({ id: user.id, email: user.email });

  const [{ n }] = await db.select({ n: count() }).from(rooms).where(eq(rooms.homeId, home.id));

  try {
    await db.insert(rooms).values({ homeId: home.id, name, position: n, createdBy: user.id });
  } catch (err) {
    if (typeof err === "object" && err && "code" in err && err.code === "23505") {
      return { error: `You already have a room called ${name}.` };
    }
    throw err;
  }

  revalidatePath(`/homes/${home.id}`);
  return { added: name };
}
