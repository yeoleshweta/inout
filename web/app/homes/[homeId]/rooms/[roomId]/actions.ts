"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { photos } from "@/lib/db/schema";
import { ensureUserRecord } from "@/lib/db/users";
import { getOwnedRoom, getSignedInUser, UUID } from "@/lib/homes/access";

const MAX_BYTES = 20 * 1024 * 1024; // matches the bucket's limit
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

type StartResult =
  | { ok: true; photoId: string; path: string; token: string }
  | { ok: false; error: string };

/**
 * Step 1 of an upload. Checks ownership and the file's type and size,
 * records the photo as "uploading", and returns a one-time signed upload link
 * for exactly one storage path inside this home's folder.
 */
export async function startPhotoUpload(input: {
  homeId: string;
  roomId: string;
  kind: "move_in" | "move_out";
  shotLabel: string;
  contentType: string;
  size: number;
}): Promise<StartResult> {
  const { supabase, user } = await getSignedInUser();
  if (!user || !user.email) return { ok: false, error: "Your session ended. Sign in again." };

  const owned = await getOwnedRoom(input.homeId, input.roomId, user.id);
  if (!owned) return { ok: false, error: "We couldn't find that room." };

  if (input.kind !== "move_in" && input.kind !== "move_out") {
    return { ok: false, error: "Choose move-in or move-out." };
  }
  const ext = EXT[input.contentType];
  if (!ext) return { ok: false, error: "That file type isn't supported. Use a JPEG, PNG, WebP or HEIC photo." };
  if (!Number.isFinite(input.size) || input.size <= 0 || input.size > MAX_BYTES) {
    return { ok: false, error: "Photos must be smaller than 20 MB." };
  }
  const shotLabel = input.shotLabel.trim().slice(0, 80) || null;

  await ensureUserRecord({ id: user.id, email: user.email });

  const photoId = crypto.randomUUID();
  const path = `${owned.home.id}/${photoId}.${ext}`;

  await db.insert(photos).values({
    id: photoId,
    homeId: owned.home.id,
    roomId: owned.room.id,
    kind: input.kind,
    shotLabel,
    storagePath: path,
    contentType: input.contentType,
    sizeBytes: input.size,
    uploadedBy: user.id,
  });

  const { data, error } = await supabase.storage.from("photos").createSignedUploadUrl(path);
  if (error || !data) {
    console.error("createSignedUploadUrl failed", error?.message);
    return { ok: false, error: "We couldn't start the upload. Try again." };
  }
  return { ok: true, photoId, path: data.path, token: data.token };
}

type SealResult = { ok: true; sealedAt: string; sha256: string } | { ok: false; error: string };

/**
 * Step 2, after the browser finished uploading. Downloads the stored file,
 * computes its SHA-256 fingerprint, and records the server's own time.
 * The phone's clock is never used.
 */
export async function sealPhoto(photoId: string): Promise<SealResult> {
  const { supabase, user } = await getSignedInUser();
  if (!user) return { ok: false, error: "Your session ended. Sign in again." };
  if (!UUID.test(photoId)) return { ok: false, error: "We couldn't find that photo." };

  const [photo] = await db.select().from(photos).where(eq(photos.id, photoId));
  if (!photo) return { ok: false, error: "We couldn't find that photo." };

  const owned = await getOwnedRoom(photo.homeId, photo.roomId, user.id);
  if (!owned) return { ok: false, error: "We couldn't find that photo." };

  if (photo.status === "sealed" && photo.sha256 && photo.receivedAt) {
    return { ok: true, sealedAt: photo.receivedAt.toISOString(), sha256: photo.sha256 };
  }

  const { data: file, error } = await supabase.storage.from("photos").download(photo.storagePath);
  if (error || !file) {
    console.error("download for sealing failed", error?.message);
    return { ok: false, error: "The upload didn't finish. Try this photo again." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const receivedAt = new Date();

  await db
    .update(photos)
    .set({ status: "sealed", sha256, receivedAt, sizeBytes: bytes.length })
    .where(and(eq(photos.id, photo.id), eq(photos.status, "uploading")));

  revalidatePath(`/homes/${photo.homeId}`);
  revalidatePath(`/homes/${photo.homeId}/rooms/${photo.roomId}`);
  return { ok: true, sealedAt: receivedAt.toISOString(), sha256 };
}
