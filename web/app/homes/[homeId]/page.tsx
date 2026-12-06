import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { homes } from "@/lib/db/schema";
import { Panel } from "@/components/dashboard/Panel";
import { StatusStrip } from "@/components/dashboard/StatusStrip";
import { JourneyStepper } from "@/components/dashboard/JourneyStepper";
import { getStage } from "@/lib/dashboard/stage";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = (d: Date | null) =>
  d
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : null;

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

  const stage = getStage(home, new Date());

  const start = day(home.leaseStart);
  const end = day(home.leaseEnd);
  const lease = start && end ? `Lease ${start} to ${end}` : "Lease dates not added yet";
  const deposit =
    home.depositAmountCents != null
      ? `Deposit ${money.format(home.depositAmountCents / 100)}`
      : "Deposit amount not added yet";

  const nextSteps: string[] = [];
  if (!start || !end) nextSteps.push("Add your lease start and end dates.");
  if (home.depositAmountCents == null) nextSteps.push("Add the deposit amount you paid.");
  nextSteps.push("Invite a roommate, if you have one.");

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* Row 1, left: hero */}
        <section
          aria-labelledby="home-title"
          className="rounded-2xl border-2 border-primary bg-primary-tint p-5 md:p-8"
        >
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="home-title" className="text-3xl font-bold leading-tight text-ink md:text-4xl">
              {home.nickname}
            </h1>
            <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-primary">
              {stage}
            </span>
          </div>
          <p className="mt-2 text-base text-ink-2">
            {lease} · {deposit}
          </p>

          <StatusStrip
            items={[
              { state: "todo", label: "Move-in record", text: "Not started. Photograph each room to begin." },
              { state: "info", label: "Photos", text: "None yet. Each photo is locked with the time we receive it." },
              // TODO: replace with wording from the verified Pennsylvania rule file
              { state: "info", label: "Deposit deadline", text: "Not started. It will show here after you add your move-out date." },
            ]}
          />

          {/* TODO task 1.4: point this at the real walkthrough */}
          <a
            href="#rooms-title"
            className="mt-5 flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto sm:inline-flex"
          >
            Start your move-in walkthrough
          </a>
        </section>

        {/* Row 1, right: what next and deadline */}
        <div className="space-y-4 md:space-y-6">
          <Panel id="next-title" title="Next steps">
            <ol className="list-decimal space-y-2 pl-5">
              {nextSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </Panel>
          <Panel id="deadline-title" title="Deposit deadline">
            <p className="font-semibold text-ink">Not started</p>
            {/* TODO: explanation from the verified Pennsylvania rule file */}
            <p>We will show the date here once you add your move-out date.</p>
          </Panel>
        </div>

        {/* Row 2: journey, full width on desktop */}
        <Panel id="journey-title" title="Your deposit journey" className="lg:col-span-2">
          <JourneyStepper current={stage} />
        </Panel>

        {/* Row 3, left: rooms */}
        <Panel id="rooms-title" title="Rooms">
          <p>Photograph each room at move-in. At move-out, each room gets a Before &amp; after view.</p>
          <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            <li className="flex min-h-24 items-center justify-center rounded-xl border-2 border-dashed border-border-strong p-3 text-center text-sm">
              Your first room
            </li>
          </ul>
        </Panel>

        {/* Row 3, right: activity */}
        <Panel id="activity-title" title="Recent activity">
          <p>Nothing yet. Photos and updates will appear here with who added them.</p>
        </Panel>
      </div>

      <p className="mt-8 text-sm text-ink-2">
        InOut helps you keep records. It is not legal advice.
      </p>
    </main>
  );
}
