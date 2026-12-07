"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { getOwnedHome, getSignedInUser } from "@/lib/homes/access";

export type EditHomeState = { error?: string };

/** "2026-06-01" from a date input becomes midnight UTC on that day, matching how dates are shown. */
const parseDay = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
};

export async function updateHome(homeId: string, _prev: EditHomeState, formData: FormData): Promise<EditHomeState> {
  const { user } = await getSignedInUser();
  if (!user) redirect("/signin");

  const home = await getOwnedHome(homeId, user.id);
  if (!home) return { error: "We couldn't find that home." };

  const nickname = String(formData.get("nickname") ?? "").trim();
  if (!nickname) return { error: "Give your home a nickname, like Oak Street apartment." };
  if (nickname.length > 80) return { error: "Keep the nickname under 80 characters." };

  const leaseStart = parseDay(formData.get("leaseStart"));
  const leaseEnd = parseDay(formData.get("leaseEnd"));
  const moveOutDate = parseDay(formData.get("moveOutDate"));

  if (leaseStart && leaseEnd && leaseEnd <= leaseStart) {
    return { error: "The lease end date must be after the start date." };
  }
  if (leaseStart && moveOutDate && moveOutDate < leaseStart) {
    return { error: "The move-out date can't be before the lease start date." };
  }

  const depositRaw = String(formData.get("depositAmount") ?? "").trim();
  const deposit = depositRaw ? Number(depositRaw) : null;
  if (deposit !== null && (!Number.isFinite(deposit) || deposit < 0)) {
    return { error: "Enter the deposit as a number, like 1500 or 1500.00." };
  }

  await db
    .update(homes)
    .set({
      nickname,
      leaseStart,
      leaseEnd,
      moveOutDate,
      depositAmountCents: deposit !== null ? Math.round(deposit * 100) : null,
      updatedAt: new Date(),
    })
    .where(eq(homes.id, home.id));

  revalidatePath(`/homes/${home.id}`);
  redirect(`/homes/${home.id}`);
}
