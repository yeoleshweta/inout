import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { signOut } from "@/lib/auth/actions";

export default async function HomesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/signin");
  }

  const myHomes = await db.select().from(homes).where(eq(homes.ownerId, user.id));

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-black px-4 py-12 text-white">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Your homes</h1>
          <p className="mt-1 text-sm text-neutral-400">{user.email}</p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="min-h-11 rounded-md border border-neutral-700 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            Sign out
          </button>
        </form>
      </div>

      {myHomes.length === 0 ? (
        <p className="text-neutral-400">You haven&apos;t added a home yet.</p>
      ) : (
        <ul className="space-y-3">
          {myHomes.map((home) => (
            <li key={home.id} className="rounded-md border border-neutral-700 bg-neutral-900 p-4">
              <p className="font-medium">{home.nickname}</p>
              {home.depositAmountCents != null && (
                <p className="mt-1 text-sm text-neutral-400">
                  Deposit: ${(home.depositAmountCents / 100).toFixed(2)}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/homes/new"
        className="mt-6 inline-block min-h-11 rounded-md bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
      >
        + Add a home
      </Link>
    </main>
  );
}