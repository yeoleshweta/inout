export const stages = ["Move in", "Living here", "Move out", "Waiting for deposit", "Resolved"] as const;
export type Stage = (typeof stages)[number];

/**
 * Works out the stage from dates only. A pure function: pass in "now" so it can be tested with any date.
 * - Before the lease starts (or no start date): Move in
 * - After the move-out date: Waiting for deposit
 * - Move-out date set, or the lease has ended: Move out
 * - Otherwise: Living here
 * "Resolved" will come from a later event (deposit returned or dispute closed).
 */
export function getStage(
  home: { leaseStart: Date | null; leaseEnd: Date | null; moveOutDate?: Date | null },
  now: Date,
): Stage {
  if (home.moveOutDate && now >= home.moveOutDate) return "Waiting for deposit";
  if (!home.leaseStart || now < home.leaseStart) return "Move in";
  if (home.moveOutDate || (home.leaseEnd && now > home.leaseEnd)) return "Move out";
  return "Living here";
}
