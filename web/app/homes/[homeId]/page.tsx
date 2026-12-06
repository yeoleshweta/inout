import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { Panel } from "@/components/dashboard/Panel";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Props = { params: Promise<{ homeId: string }> };

export default function HomeDashboardPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 text-ink-2 md:px-6 md:py-8">
          Loading…
        </main>
      }
    >
      <Dashboard params={params} />
    </Suspense>
  );
}

async function Dashboard({ params }: Props) {
  await connection();

  const { homeId } = await params;
  if (!UUID.test(homeId)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/signin");

  const [home] = await db
    .select()
    .from(homes)
    .where(and(eq(homes.id, homeId), eq(homes.ownerId, user.id)));
  if (!home) notFound();

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* Row 1, left: hero */}
        <section
          aria-labelledby="home-title"
          className="rounded-2xl border-2 border-primary bg-primary-tint p-5 md:p-8"
        >
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="home-title" className="text-3xl font-bold text-ink md:text-4xl">
              {home.nickname}
            </h1>
            <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-primary">
              Living here
            </span>
          </div>
          <p className="mt-2 text-ink-2">Status strip and main button go here (Step L2).</p>
        </section>

        {/* Row 1, right: what next and deadline */}
        <div className="space-y-4 md:space-y-6">
          <Panel id="next-title" title="Next steps">
            <p>Your next actions will show here.</p>
          </Panel>
          <Panel id="deadline-title" title="Deposit deadline">
            <p className="font-semibold text-ink">Not started</p>
          </Panel>
        </div>

        {/* Row 2: journey, full width on desktop */}
        <Panel id="journey-title" title="Your deposit journey" className="lg:col-span-2">
          <p>Five stages go here (Step L3).</p>
        </Panel>

        {/* Row 3, left: rooms */}
        <Panel id="rooms-title" title="Rooms">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <li className="flex min-h-24 items-center justify-center rounded-xl border-2 border-dashed border-border-strong p-3 text-center text-sm">
              Your first room
            </li>
          </ul>
        </Panel>

        {/* Row 3, right: activity */}
        <Panel id="activity-title" title="Recent activity">
          <p>Nothing yet.</p>
        </Panel>
      </div>
    </main>
  );
}
