"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { homes, homeMembers } from "@/lib/db/schema";
import { ensureUserRecord } from "@/lib/db/users";

export type CreateHomeState = {
  error?: string;
};

export async function createHome(
  _prevState: CreateHomeState,
  formData: FormData
): Promise<CreateHomeState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/signin");
  }

  const nickname = (formData.get("nickname") as string)?.trim();
  const leaseStart = formData.get("leaseStart") as string;
  const leaseEnd = formData.get("leaseEnd") as string;
  const depositAmount = formData.get("depositAmount") as string;

  if (!nickname) {
    return { error: "Give your home a nickname, like \u201COak Street Apartment.\u201D" };
  }

  const start = leaseStart ? new Date(leaseStart) : null;
  const end = leaseEnd ? new Date(leaseEnd) : null;
  if (start && end && end <= start) {
    return { error: "The lease end date must be after the start date." };
  }

  const deposit = depositAmount ? Number(depositAmount) : null;
  if (deposit !== null && (!Number.isFinite(deposit) || deposit < 0)) {
    return { error: "Enter the deposit as a number, like 1500 or 1500.00." };
  }

  await ensureUserRecord({ id: user.id, email: user.email });

  const [home] = await db
    .insert(homes)
    .values({
      ownerId: user.id,
      nickname,
      leaseStart: start,
      leaseEnd: end,
      depositAmountCents: deposit !== null ? Math.round(deposit * 100) : null,
    })
    .returning();

  await db.insert(homeMembers).values({
    homeId: home.id,
    userId: user.id,
    role: "owner",
  });

  redirect("/homes");
}