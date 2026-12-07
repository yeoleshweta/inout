import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NewHomeForm } from "./new-home-form";

export default function NewHomePage() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-8 md:px-6 md:py-12">
      <Link
        href="/homes"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        ← Back to your home
      </Link>
      <h1 className="mt-2 text-3xl font-bold text-ink">Add a home</h1>
      <p className="mt-2 text-base text-ink-2">
        Start with the place you rent. You can add or change the dates and deposit later.
      </p>
      <div className="mt-6 rounded-2xl border border-border bg-surface p-5 md:p-8">
        <Suspense fallback={<p className="text-ink-2">Loading…</p>}>
          <SignedInForm />
        </Suspense>
      </div>
    </main>
  );
}

async function SignedInForm() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/signin");
  return <NewHomeForm />;
}
