export type PairablePhoto = {
  id: string;
  kind: "move_in" | "move_out";
  shotLabel: string | null;
  receivedAt: Date | null;
};

export type Pair<P extends PairablePhoto> = {
  moveIn: P;
  moveOut: P;
  /** "label": matched by the same shot label. "order": no labels, matched by the order they were taken. */
  matchedBy: "label" | "order";
};

const norm = (s: string | null) => (s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const byTime = (a: PairablePhoto, b: PairablePhoto) =>
  (a.receivedAt?.getTime() ?? 0) - (b.receivedAt?.getTime() ?? 0);

/**
 * Pairs one room's move-in and move-out photos. A pure function: no database, no clock.
 * 1. Photos with the same shot label are paired first.
 * 2. Photos with no label are paired in the order they were taken.
 * Anything left over is returned as unpaired, so the screen can say so honestly.
 */
export function pairPhotos<P extends PairablePhoto>(photos: P[]) {
  const moveIn = photos.filter((p) => p.kind === "move_in").sort(byTime);
  const moveOut = photos.filter((p) => p.kind === "move_out").sort(byTime);
  const usedIn = new Set<string>();
  const usedOut = new Set<string>();
  const pairs: Pair<P>[] = [];

  for (const out of moveOut) {
    const label = norm(out.shotLabel);
    if (!label) continue;
    const match = moveIn.find((p) => !usedIn.has(p.id) && norm(p.shotLabel) === label);
    if (match) {
      pairs.push({ moveIn: match, moveOut: out, matchedBy: "label" });
      usedIn.add(match.id);
      usedOut.add(out.id);
    }
  }

  const restIn = moveIn.filter((p) => !usedIn.has(p.id) && !norm(p.shotLabel));
  const restOut = moveOut.filter((p) => !usedOut.has(p.id) && !norm(p.shotLabel));
  for (let i = 0; i < Math.min(restIn.length, restOut.length); i++) {
    const a = restIn.at(i)!;
    const b = restOut.at(i)!;
    pairs.push({ moveIn: a, moveOut: b, matchedBy: "order" });
    usedIn.add(a.id);
    usedOut.add(b.id);
  }

  return {
    pairs,
    unpairedMoveIn: moveIn.filter((p) => !usedIn.has(p.id)),
    unpairedMoveOut: moveOut.filter((p) => !usedOut.has(p.id)),
  };
}
