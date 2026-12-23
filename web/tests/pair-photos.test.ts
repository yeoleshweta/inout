import { describe, expect, it } from "vitest";
import { pairPhotos, type PairablePhoto } from "@/lib/ai/pair-photos";

// Fixed times: tests never depend on today's date.
const photo = (
  id: string,
  kind: PairablePhoto["kind"],
  shotLabel: string | null = null,
  minute = 0,
): PairablePhoto => ({ id, kind, shotLabel, receivedAt: new Date(Date.UTC(2026, 0, 1, 12, minute)) });

const ids = (photos: PairablePhoto[]) => {
  const { pairs, unpairedMoveIn, unpairedMoveOut } = pairPhotos(photos);
  return {
    pairs: pairs.map((p) => [p.moveIn.id, p.moveOut.id, p.matchedBy]),
    unpairedIn: unpairedMoveIn.map((p) => p.id),
    unpairedOut: unpairedMoveOut.map((p) => p.id),
  };
};

describe("pairPhotos", () => {
  it("matches shot labels, ignoring case and extra spaces, whatever order they were taken", () => {
    const result = ids([
      photo("in-sink", "move_in", "Under  Sink", 1),
      photo("in-oven", "move_in", "oven", 2),
      photo("out-oven", "move_out", "Oven ", 3),
      photo("out-sink", "move_out", "under sink", 4),
    ]);
    expect(result.pairs).toEqual([
      ["in-oven", "out-oven", "label"],
      ["in-sink", "out-sink", "label"],
    ]);
  });

  it("pairs unlabeled photos in the order they were taken", () => {
    const result = ids([
      photo("in-2", "move_in", null, 2),
      photo("in-1", "move_in", null, 1),
      photo("out-1", "move_out", null, 3),
      photo("out-2", "move_out", null, 4),
    ]);
    expect(result.pairs).toEqual([
      ["in-1", "out-1", "order"],
      ["in-2", "out-2", "order"],
    ]);
  });

  it("never guesses: a labeled photo with no matching label stays unpaired", () => {
    const result = ids([photo("in", "move_in", "oven"), photo("out", "move_out", null)]);
    expect(result).toEqual({ pairs: [], unpairedIn: ["in"], unpairedOut: ["out"] });
  });

  it("reports leftovers", () => {
    const result = ids([
      photo("in-1", "move_in", null, 1),
      photo("in-2", "move_in", null, 2),
      photo("out-1", "move_out", null, 3),
    ]);
    expect(result.unpairedIn).toEqual(["in-2"]);
    expect(result.unpairedOut).toEqual([]);
  });
});
