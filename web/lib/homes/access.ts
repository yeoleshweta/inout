import "server-only";
import { and, eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { homes, rooms } from "@/lib/db/schema";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The Supabase client for this request, and the verified signed-in user (or null). */
export async function getSignedInUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

/** The home, only if it exists AND belongs to this user. Otherwise null. */
export async function getOwnedHome(homeId: string, userId: string) {
  if (!UUID.test(homeId)) return null;
  const [home] = await db
    .select()
    .from(homes)
    .where(and(eq(homes.id, homeId), eq(homes.ownerId, userId)));
  return home ?? null;
}

/** The room, only if it is in this home AND the home belongs to this user. Otherwise null. */
export async function getOwnedRoom(homeId: string, roomId: string, userId: string) {
  if (!UUID.test(homeId) || !UUID.test(roomId)) return null;
  const [row] = await db
    .select({ room: rooms, home: homes })
    .from(rooms)
    .innerJoin(homes, eq(rooms.homeId, homes.id))
    .where(and(eq(rooms.id, roomId), eq(rooms.homeId, homeId), eq(homes.ownerId, userId)));
  return row ?? null;
}
