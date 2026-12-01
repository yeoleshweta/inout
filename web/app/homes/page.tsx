import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";

export default async function HomesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/signin");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-black px-4 py-12 text-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">Welcome</h1>
        <p className="mt-2 text-sm text-neutral-400">{user.email}</p>
      </div>

      <form action={signOut}>
        <button
          type="submit"
          className="min-h-11 rounded-md border border-neutral-700 px-4 py-2.5 font-medium text-neutral-200 transition-colors hover:bg-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          Sign out
        </button>
      </form>
    </main>
  );
}