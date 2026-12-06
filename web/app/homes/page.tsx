import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";

export default function HomesIndexPage() {
  return (
    <Suspense fallback={null}>
      <HomesRedirect />
    </Suspense>
  );
}

async function HomesRedirect() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/signin");

  const [latest] = await db
    .select({ id: homes.id })
    .from(homes)
    .where(eq(homes.ownerId, user.id))
    .orderBy(desc(homes.createdAt))
    .limit(1);

  if (latest) redirect(`/homes/${latest.id}`);

  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-12 md:px-6">
      <h1 className="text-3xl font-bold text-ink">Add your first home</h1>
      <p className="mt-3 text-base text-ink-2">
        Start with the place you rent. You will photograph it room by room next.
      </p>
      <Link
        href="/homes/new"
        className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Add a home
      </Link>
    </main>
  );
}
