import Link from "next/link";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { comparisons, findings, photos } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";
import { pairPhotos } from "@/lib/ai/pair-photos";
import { PROMPT_VERSION } from "@/lib/ai/compare-photos";
import { CompareButton } from "@/components/rooms/CompareButton";
import { FindingCard, type FindingView } from "@/components/rooms/FindingCard";

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

export async function BeforeAfter({ homeId, roomId, roomName }: { homeId: string; roomId: string; roomName: string }) {
  const supabase = await createClient();

  const sealed = await db
    .select()
    .from(photos)
    .where(and(eq(photos.roomId, roomId), eq(photos.status, "sealed")));
  const { pairs, unpairedMoveIn, unpairedMoveOut } = pairPhotos(sealed);

  const runs = await db
    .select()
    .from(comparisons)
    .where(and(eq(comparisons.roomId, roomId), eq(comparisons.promptVersion, PROMPT_VERSION)));
  const runFor = (inId: string, outId: string) => runs.find((r) => r.moveInPhotoId === inId && r.moveOutPhotoId === outId);

  const allFindings = runs.length
    ? await db.select().from(findings).where(inArray(findings.comparisonId, runs.map((r) => r.id)))
    : [];

  const urls = new Map<string, string>();
  const paths = pairs.flatMap((p) => [p.moveIn.storagePath, p.moveOut.storagePath]);
  if (paths.length > 0) {
    const { data } = await supabase.storage.from("photos").createSignedUrls(paths, 60 * 60);
    data?.forEach((d) => {
      if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
    });
  }

  const toCompare = pairs
    .filter((p) => !runFor(p.moveIn.id, p.moveOut.id))
    .map((p) => ({ moveInPhotoId: p.moveIn.id, moveOutPhotoId: p.moveOut.id }));

  const moveOutLink = `/homes/${homeId}/rooms/${roomId}?kind=move_out`;

  if (pairs.length === 0) {
    return (
      <section aria-labelledby="ba-title" className="mt-6 rounded-2xl border border-border bg-surface p-5 md:p-6">
        <h2 id="ba-title" className="text-lg font-bold text-ink md:text-xl">Before &amp; after</h2>
        <p className="mt-3 text-base text-ink-2">
          To compare, this room needs at least one move-in photo and one move-out photo of the same spot. Give them the same
          label, like &ldquo;north wall&rdquo;, so they are matched.
        </p>
        <Link href={moveOutLink} className={`mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover ${ring}`}>
          Add move-out photos
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="ba-title" className="mt-6 space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 md:p-6">
        <h2 id="ba-title" className="text-lg font-bold text-ink md:text-xl">Before &amp; after</h2>
        <p className="mt-2 text-base text-ink-2">
          Software looks for visible differences between each move-in photo and its move-out photo. It only suggests. You
          decide what goes in your record.
        </p>
        <div className="mt-4">
          {toCompare.length > 0 ? (
            <CompareButton homeId={homeId} roomId={roomId} pairs={toCompare} />
          ) : (
            <p className="font-semibold text-ink">All {pairs.length} pairs compared.</p>
          )}
        </div>
      </div>

      <ol className="space-y-6">
        {pairs.map((pair, i) => {
          const run = runFor(pair.moveIn.id, pair.moveOut.id);
          const list: FindingView[] = run ? allFindings.filter((f) => f.comparisonId === run.id) : [];
          const label = pair.moveIn.shotLabel || pair.moveOut.shotLabel;
          return (
            <li key={`${pair.moveIn.id}-${pair.moveOut.id}`} className="rounded-2xl border border-border bg-surface p-5 md:p-6">
              <h3 className="text-base font-bold text-ink md:text-lg">
                Pair {i + 1}
                {label ? `: ${label}` : ""}
              </h3>
              {pair.matchedBy === "order" && (
                <p className="mt-1 text-sm text-ink-2">
                  Matched by the order the photos were taken, because they have no labels. Check they show the same spot.
                </p>
              )}

              <div className="mt-3 grid grid-cols-2 gap-2 md:gap-4">
                {(
                  [
                    ["Move-in", pair.moveIn],
                    ["Move-out", pair.moveOut],
                  ] as const
                ).map(([word, photo]) => {
                  const url = urls.get(photo.storagePath);
                  return (
                    <figure key={photo.id}>
                      {url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={url}
                          alt={`${roomName}, ${word.toLowerCase()}${label ? `, ${label}` : ""}`}
                          loading="lazy"
                          className="aspect-[4/3] w-full rounded-lg bg-ground object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-ground text-sm text-ink-2">
                          Preview unavailable
                        </div>
                      )}
                      <figcaption className="mt-1 text-sm font-semibold text-ink">{word}</figcaption>
                    </figure>
                  );
                })}
              </div>

              <div className="mt-4">
                {!run ? (
                  <p className="text-ink-2">Not compared yet.</p>
                ) : run.status === "not_comparable" ? (
                  <p className="text-ink">
                    <span className="font-semibold">Couldn&apos;t compare: </span>
                    {run.note ?? "the photos don't show the same area clearly."} Try retaking the move-out photo from the same spot.
                  </p>
                ) : list.length === 0 ? (
                  <p className="text-ink">
                    <span aria-hidden="true" className="text-success">✓ </span>
                    No visible differences found. You can still add your own notes later.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {list.map((f) => (
                      <FindingCard key={f.id} finding={f} />
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {(unpairedMoveIn.length > 0 || unpairedMoveOut.length > 0) && (
        <p className="rounded-xl bg-ground p-4 text-sm text-ink-2">
          {unpairedMoveIn.length > 0 && `${unpairedMoveIn.length} move-in photo${unpairedMoveIn.length === 1 ? " has" : "s have"} no move-out match. `}
          {unpairedMoveOut.length > 0 && `${unpairedMoveOut.length} move-out photo${unpairedMoveOut.length === 1 ? " has" : "s have"} no move-in match. `}
          Use the same label for both photos of a spot so they can be compared.
        </p>
      )}

      <p className="text-sm text-ink-2">
        These are suggestions from software. You decide what goes in your record. This is not legal advice.
      </p>
    </section>
  );
}
