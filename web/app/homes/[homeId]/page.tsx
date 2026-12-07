import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { photos, rooms } from "@/lib/db/schema";
import { getOwnedHome, getSignedInUser } from "@/lib/homes/access";
import { formatSealTime } from "@/lib/format";
import { Panel } from "@/components/dashboard/Panel";
import { StatusStrip, type StatusItem } from "@/components/dashboard/StatusStrip";
import { JourneyStepper } from "@/components/dashboard/JourneyStepper";
import { AddRoomForm } from "@/components/rooms/AddRoomForm";
import { getStage } from "@/lib/dashboard/stage";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = (d: Date | null) =>
  d
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : null;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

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

  const { user } = await getSignedInUser();
  if (!user) redirect("/signin");

  const home = await getOwnedHome(homeId, user.id);
  if (!home) notFound();

  const stage = getStage(home, new Date());
  const kind = stage === "Move out" ? "move_out" : "move_in";
  const kindWord = kind === "move_in" ? "move-in" : "move-out";

  // One row per room, with its sealed photo counts.
  const roomRows = await db
    .select({
      id: rooms.id,
      name: rooms.name,
      moveIn: sql<number>`count(${photos.id}) filter (where ${photos.kind} = 'move_in' and ${photos.status} = 'sealed')`.mapWith(Number),
      moveOut: sql<number>`count(${photos.id}) filter (where ${photos.kind} = 'move_out' and ${photos.status} = 'sealed')`.mapWith(Number),
    })
    .from(rooms)
    .leftJoin(photos, eq(photos.roomId, rooms.id))
    .where(eq(rooms.homeId, home.id))
    .groupBy(rooms.id)
    .orderBy(asc(rooms.position), asc(rooms.createdAt));

  const recent = await db
    .select({ id: photos.id, kind: photos.kind, receivedAt: photos.receivedAt, uploadedBy: photos.uploadedBy, room: rooms.name })
    .from(photos)
    .innerJoin(rooms, eq(photos.roomId, rooms.id))
    .where(and(eq(photos.homeId, home.id), eq(photos.status, "sealed")))
    .orderBy(desc(photos.receivedAt))
    .limit(5);

  const countFor = (r: (typeof roomRows)[number]) => (kind === "move_in" ? r.moveIn : r.moveOut);
  const totalSealed = roomRows.reduce((sum, r) => sum + r.moveIn + r.moveOut, 0);
  const roomsDone = roomRows.filter((r) => countFor(r) > 0).length;
  const nextRoom = roomRows.find((r) => countFor(r) === 0);

  const start = day(home.leaseStart);
  const end = day(home.leaseEnd);
  const lease = start && end ? `Lease ${start} to ${end}` : "Lease dates not added yet";
  const deposit =
    home.depositAmountCents != null
      ? `Deposit ${money.format(home.depositAmountCents / 100)}`
      : "Deposit amount not added yet";

  const recordItem: StatusItem =
    roomRows.length === 0
      ? { state: "todo", label: `${kind === "move_in" ? "Move-in" : "Move-out"} record`, text: "No rooms yet. Add the rooms in your home to begin." }
      : nextRoom
        ? {
            state: "todo",
            label: `${kind === "move_in" ? "Move-in" : "Move-out"} record`,
            text: `${roomsDone} of ${plural(roomRows.length, "room")} photographed. Next: ${nextRoom.name}.`,
          }
        : { state: "done", label: `${kind === "move_in" ? "Move-in" : "Move-out"} record`, text: `All ${plural(roomRows.length, "room")} photographed.` };

  const photosItem: StatusItem =
    totalSealed > 0
      ? { state: "done", label: "Photos", text: `${plural(totalSealed, "photo")} sealed with the time we received them.` }
      : { state: "info", label: "Photos", text: "None yet. Each photo is sealed with the time we receive it." };

  const primary =
    roomRows.length === 0
      ? { href: "#room-name", label: "Add your first room" }
      : nextRoom
        ? { href: `/homes/${home.id}/rooms/${nextRoom.id}?kind=${kind}`, label: `Photograph the ${nextRoom.name}` }
        : { href: "#rooms-title", label: "Review your rooms" };

  const moveOut = day(home.moveOutDate);

  const nextSteps: string[] = [];
  if (!moveOut && stage === "Move out") nextSteps.push("Add your move-out date.");
  if (!start || !end) nextSteps.push("Add your lease start and end dates.");
  if (home.depositAmountCents == null) nextSteps.push("Add the deposit amount you paid.");
  if (roomRows.length > 0 && roomRows.length < 3) nextSteps.push("Add any rooms you haven't listed yet.");

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* Row 1, left: hero */}
        <section aria-labelledby="home-title" className="rounded-2xl border-2 border-primary bg-primary-tint p-5 md:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="home-title" className="text-3xl font-bold leading-tight text-ink md:text-4xl">
              {home.nickname}
            </h1>
            <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-primary">{stage}</span>
          </div>
          <p className="mt-2 text-base text-ink-2">
            {lease} · {deposit}
            {moveOut ? ` · Moving out ${moveOut}` : ""}
          </p>
          <Link
            href={`/homes/${home.id}/edit`}
            className={`mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4 ${ring}`}
          >
            Edit home details
          </Link>

          <StatusStrip
            items={[
              recordItem,
              photosItem,
              // TODO: replace with wording from the verified Pennsylvania rule file
              {
                state: "info",
                label: "Deposit deadline",
                text: moveOut
                  ? `You move out ${moveOut}. The due date will appear once our Pennsylvania rules are checked.`
                  : "Not started. Add your move-out date to begin.",
              },
            ]}
          />

          <Link
            href={primary.href}
            className={`mt-5 flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover sm:inline-flex sm:w-auto ${ring}`}
          >
            {primary.label}
          </Link>
        </section>

        {/* Row 1, right: what next and deadline */}
        <div className="space-y-4 md:space-y-6">
          <Panel id="next-title" title="Next steps">
            {nextSteps.length > 0 ? (
              <ol className="list-decimal space-y-2 pl-5">
                {nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            ) : (
              <p>Nothing else right now. Keep going with the button on the left.</p>
            )}
          </Panel>
          <Panel id="deadline-title" title="Deposit deadline">
            {moveOut ? (
              <>
                <p className="font-semibold text-ink">Move-out date: {moveOut}</p>
                {/* TODO: compute the due date from the verified Pennsylvania rule file */}
                <p>The deadline calculation is coming next. We won&apos;t show a date until it is checked against Pennsylvania law.</p>
              </>
            ) : (
              <>
                <p className="font-semibold text-ink">Not started</p>
                <p>
                  Add your move-out date in{" "}
                  <Link href={`/homes/${home.id}/edit`} className={`font-semibold text-primary underline ${ring}`}>
                    home details
                  </Link>
                  .
                </p>
              </>
            )}
          </Panel>
        </div>

        {/* Row 2: journey */}
        <Panel id="journey-title" title="Your deposit journey" className="lg:col-span-2">
          <JourneyStepper current={stage} />
        </Panel>

        {/* Row 3, left: rooms */}
        <Panel id="rooms-title" title="Rooms">
          {roomRows.length === 0 ? (
            <p>Add each room in your home. You will photograph them one by one.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {roomRows.map((r) => {
                const n = countFor(r);
                return (
                  <li key={r.id}>
                    <Link
                      href={`/homes/${home.id}/rooms/${r.id}?kind=${kind}`}
                      className={`flex min-h-24 flex-col justify-between rounded-xl border-2 p-3 hover:bg-ground ${ring} ${
                        n > 0 ? "border-border bg-surface" : "border-dashed border-border-strong bg-surface"
                      }`}
                    >
                      <span className="font-semibold text-ink">{r.name}</span>
                      <span className={`text-sm ${n > 0 ? "text-success" : "text-ink-2"}`}>
                        {n > 0 ? `✓ ${plural(n, `${kindWord} photo`)}` : "No photos yet"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <AddRoomForm homeId={home.id} />
        </Panel>

        {/* Row 3, right: activity */}
        <Panel id="activity-title" title="Recent activity">
          {recent.length === 0 ? (
            <p>Nothing yet. Photos will appear here with who added them.</p>
          ) : (
            <ul className="space-y-3">
              {recent.map((a) => (
                <li key={a.id}>
                  <p className="text-ink">
                    {a.uploadedBy === user.id ? "You" : "A roommate"} added a {a.kind === "move_in" ? "move-in" : "move-out"} photo to {a.room}
                  </p>
                  {a.receivedAt && <p className="text-sm">{formatSealTime(a.receivedAt)}</p>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <p className="mt-8 text-sm text-ink-2">InOut helps you keep records. It is not legal advice.</p>
    </main>
  );
}
