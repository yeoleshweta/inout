import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

export async function AccountMenu() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const initials = user.email.slice(0, 2).toUpperCase();

  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-tint text-sm font-bold text-primary"
      >
        {initials}
      </span>
      <span className="hidden max-w-48 truncate text-sm text-ink-2 md:inline">
        {user.email}
      </span>
      <form action={signOut}>
        <button
          type="submit"
          className={`min-h-11 rounded-lg border border-border-strong px-4 text-sm font-semibold text-ink hover:bg-ground ${ring}`}
        >
          Sign out
        </button>
      </form>
    </div>
  );
}