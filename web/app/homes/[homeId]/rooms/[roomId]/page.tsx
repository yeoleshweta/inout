import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { photos, rooms } from "@/lib/db/schema";
import { getOwnedRoom, getSignedInUser } from "@/lib/homes/access";
import { formatSealTime } from "@/lib/format";
import { PhotoUploader } from "@/components/rooms/PhotoUploader";
import { BeforeAfter } from "@/components/rooms/BeforeAfter";

type Props = {
  params: Promise<{ homeId: string; roomId: string }>;
  searchParams: Promise<{ kind?: string }>;
};

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function RoomPage(props: Props) {
  return (
    <Suspense
      fallback={
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 text-ink-2 md:px-6 md:py-8">
          Loading…
        </main>
      }
    >
      <Room {...props} />
    </Suspense>
  );
}

async function Room({ params, searchParams }: Props) {
  await connection();
  const { homeId, roomId } = await params;
  const { kind: kindParam } = await searchParams;
  const view = kindParam === "move_out" ? "move_out" : kindParam === "compare" ? "compare" : "move_in";
  const kind = view === "move_out" ? "move_out" : "move_in";

  const { supabase, user } = await getSignedInUser();
  if (!user) redirect("/signin");

  const owned = await getOwnedRoom(homeId, roomId, user.id);
  if (!owned) notFound();
  const { room, home } = owned;

  const sealed = await db
    .select()
    .from(photos)
    .where(and(eq(photos.roomId, room.id), eq(photos.kind, kind), eq(photos.status, "sealed")))
    .orderBy(desc(photos.receivedAt));

  const urls = new Map<string, string>();
  if (sealed.length > 0) {
    const { data } = await supabase.storage
      .from("photos")
      .createSignedUrls(
        sealed.map((p) => p.storagePath),
        60 * 60,
      );
    data?.forEach((d) => {
      if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
    });
  }

  const allRooms = await db
    .select({ id: rooms.id, name: rooms.name })
    .from(rooms)
    .where(eq(rooms.homeId, home.id))
    .orderBy(asc(rooms.position), asc(rooms.createdAt));
  const index = allRooms.findIndex((r) => r.id === room.id);
  const nextRoom = index >= 0 ? allRooms.at(index + 1) : undefined;

  const tabs = [
    { kind: "move_in", label: "Move-in" },
    { kind: "move_out", label: "Move-out" },
    { kind: "compare", label: "Before & after" },
  ] as const;
  const kindWord = kind === "move_in" ? "move-in" : "move-out";

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-2">
          <li>
            <Link href={`/homes/${home.id}`} className={`inline-flex min-h-11 items-center font-semibold text-primary hover:underline ${ring}`}>
              {home.nickname}
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <span aria-current="page" className="text-ink">
              {room.name}
            </span>
          </li>
        </ol>
      </nav>

      <h1 className="mt-1 text-3xl font-bold text-ink md:text-4xl">{room.name}</h1>

      <nav aria-label="Photo set" className="mt-5">
        <ul className="grid grid-cols-3 gap-1 border-b border-border sm:flex sm:gap-2">
          {tabs.map((t) => {
            const current = t.kind === view;
            return (
              <li key={t.kind}>
                <Link
                  href={`/homes/${home.id}/rooms/${room.id}?kind=${t.kind}`}
                  aria-current={current ? "page" : undefined}
                  className={`-mb-px flex h-full min-h-11 items-center justify-center border-b-4 px-1 text-center font-semibold sm:px-4 ${ring} ${
                    current ? "border-primary text-ink" : "border-transparent text-ink-2 hover:text-ink"
                  }`}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {view === "compare" ? (
        <BeforeAfter homeId={home.id} roomId={room.id} roomName={room.name} />
      ) : (
      <div className="mt-6 grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <PhotoUploader homeId={home.id} roomId={room.id} roomName={room.name} kind={kind} />

        <section aria-labelledby="gallery-title" className="rounded-2xl border border-border bg-surface p-5 md:p-6">
          <h2 id="gallery-title" className="text-lg font-bold text-ink md:text-xl">
            Sealed {kindWord} photos <span className="font-normal text-ink-2">({sealed.length})</span>
          </h2>

          {sealed.length === 0 ? (
            <p className="mt-3 text-base text-ink-2">
              No {kindWord} photos yet. Photos you add appear here once they are sealed.
            </p>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {sealed.map((p) => {
                const url = urls.get(p.storagePath);
                const when = p.receivedAt ? formatSealTime(p.receivedAt) : "";
                return (
                  <li key={p.id} className="overflow-hidden rounded-xl border border-border">
                    {url ? (
                      // Signed URLs expire, so a plain img is simpler than next/image here.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt={`${room.name}, ${kindWord}${p.shotLabel ? `, ${p.shotLabel}` : ""}`}
                        loading="lazy"
                        className="aspect-[4/3] w-full bg-ground object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center bg-ground p-2 text-center text-sm text-ink-2">
                        Preview unavailable
                      </div>
                    )}
                    <div className="space-y-0.5 p-2 text-sm">
                      {p.shotLabel && <p className="font-semibold text-ink">{p.shotLabel}</p>}
                      <p className="text-ink">
                        <span aria-hidden="true" className="text-success">✓ </span>
                        Sealed {when}
                      </p>
                      <p className="truncate font-mono text-xs text-ink-2" title={p.sha256 ?? ""}>
                        Fingerprint {p.sha256?.slice(0, 12)}…
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <details className="mt-5 rounded-xl bg-ground p-4 text-sm text-ink-2">
            <summary className={`cursor-pointer py-3 font-semibold text-ink ${ring}`}>What does “sealed” mean?</summary>
            <p className="mt-2">
              When a photo reaches our server, we record the time our server received it and a fingerprint of the file
              (SHA-256). If the file is changed later, its fingerprint will not match.
            </p>
            <p className="mt-2">
              This is a record of when we received the photo. It is not legal proof of the room&apos;s condition, and it
              is not legal advice.
            </p>
          </details>
        </section>
      </div>
      )}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <Link
          href={`/homes/${home.id}`}
          className={`inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong bg-surface px-5 font-semibold text-ink hover:bg-ground ${ring}`}
        >
          Back to overview
        </Link>
        {nextRoom && (
          <Link
            href={`/homes/${home.id}/rooms/${nextRoom.id}?kind=${view}`}
            className={`inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover ${ring}`}
          >
            Next room: {nextRoom.name} →
          </Link>
        )}
      </div>
    </main>
  );
}
