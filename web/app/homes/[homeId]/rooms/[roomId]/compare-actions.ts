"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { comparisons, findings, homes, photos } from "@/lib/db/schema";
import { getOwnedRoom, getSignedInUser, UUID } from "@/lib/homes/access";
import { comparePhotos, MODEL, PROMPT_VERSION } from "@/lib/ai/compare-photos";

export type CompareOutcome = {
  status: "done" | "not_comparable" | "skipped" | "failed";
  findingCount: number;
  message?: string;
};

/** Compares one move-in/move-out pair. Called once per pair by the Compare button. */
export async function comparePair(
  homeId: string,
  roomId: string,
  moveInPhotoId: string,
  moveOutPhotoId: string,
): Promise<CompareOutcome> {
  const { supabase, user } = await getSignedInUser();
  if (!user) return { status: "failed", findingCount: 0, message: "Your session ended. Sign in again." };

  // 1. The room must be in a home this user owns.
  const owned = await getOwnedRoom(homeId, roomId, user.id);
  if (!owned) return { status: "failed", findingCount: 0, message: "We couldn't find that room." };
  if (!UUID.test(moveInPhotoId) || !UUID.test(moveOutPhotoId)) {
    return { status: "failed", findingCount: 0, message: "We couldn't find those photos." };
  }

  // 2. Both photos must be sealed, in this room, and the right kinds.
  const rows = await db
    .select()
    .from(photos)
    .where(and(eq(photos.roomId, owned.room.id), eq(photos.status, "sealed"), inArray(photos.id, [moveInPhotoId, moveOutPhotoId])));
  const before = rows.find((r) => r.id === moveInPhotoId && r.kind === "move_in");
  const after = rows.find((r) => r.id === moveOutPhotoId && r.kind === "move_out");
  if (!before || !after) return { status: "failed", findingCount: 0, message: "We couldn't find those photos." };

  // 3. Don't pay twice for the same pair with the same prompt.
  const [existing] = await db
    .select({ id: comparisons.id })
    .from(comparisons)
    .where(
      and(
        eq(comparisons.moveInPhotoId, before.id),
        eq(comparisons.moveOutPhotoId, after.id),
        eq(comparisons.promptVersion, PROMPT_VERSION),
      ),
    );
  if (existing) return { status: "skipped", findingCount: 0 };

  try {
    // 4. Download both private photos with the user's own session.
    const download = async (path: string) => {
      const { data, error } = await supabase.storage.from("photos").download(path);
      if (error || !data) throw new Error("download failed");
      return Buffer.from(await data.arrayBuffer());
    };
    const [a, b] = await Promise.all([download(before.storagePath), download(after.storagePath)]);

    // 5. Ask the model, then store the run and its findings together.
    const result = await comparePhotos(
      { bytes: a, contentType: before.contentType },
      { bytes: b, contentType: after.contentType },
    );

    await db.transaction(async (tx) => {
      const [cmp] = await tx
        .insert(comparisons)
        .values({
          homeId: owned.home.id,
          roomId: owned.room.id,
          moveInPhotoId: before.id,
          moveOutPhotoId: after.id,
          status: result.comparable ? "done" : "not_comparable",
          note: result.notComparableReason,
          modelName: MODEL,
          promptVersion: PROMPT_VERSION,
        })
        .returning({ id: comparisons.id });
      if (result.comparable && result.findings.length > 0) {
        await tx.insert(findings).values(result.findings.map((f) => ({ ...f, comparisonId: cmp.id })));
      }
    });

    revalidatePath(`/homes/${owned.home.id}/rooms/${owned.room.id}`);
    return result.comparable
      ? { status: "done", findingCount: result.findings.length }
      : { status: "not_comparable", findingCount: 0, message: result.notComparableReason ?? "These photos couldn't be compared." };
  } catch (err) {
    // Never log image data or the API key; the message is enough to debug.
    console.error("comparePair failed:", err instanceof Error ? err.message : err);
    return { status: "failed", findingCount: 0, message: "Something went wrong comparing this pair. Try again." };
  }
}

export type ReviewStatus = "pending" | "agreed" | "disagreed" | "unsure";

/** Saves the renter's decision on one AI suggestion. "pending" is the undo. */
export async function reviewFinding(findingId: string, status: ReviewStatus): Promise<{ ok: boolean }> {
  const { user } = await getSignedInUser();
  if (!user || !UUID.test(findingId)) return { ok: false };
  if (!["pending", "agreed", "disagreed", "unsure"].includes(status)) return { ok: false };

  // A finding has no home of its own: it reaches the home through its comparison.
  const [row] = await db
    .select({ id: findings.id, homeId: comparisons.homeId, roomId: comparisons.roomId })
    .from(findings)
    .innerJoin(comparisons, eq(findings.comparisonId, comparisons.id))
    .innerJoin(homes, eq(comparisons.homeId, homes.id))
    .where(and(eq(findings.id, findingId), eq(homes.ownerId, user.id)));
  if (!row) return { ok: false };

  await db
    .update(findings)
    .set({
      reviewStatus: status,
      reviewedBy: status === "pending" ? null : user.id,
      reviewedAt: status === "pending" ? null : new Date(),
    })
    .where(eq(findings.id, row.id));

  revalidatePath(`/homes/${row.homeId}`);
  return { ok: true };
}
