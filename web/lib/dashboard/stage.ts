export const stages = ["Move in", "Living here", "Move out", "Waiting for deposit", "Resolved"] as const;
export type Stage = (typeof stages)[number];

export function getStage(
  home: { leaseStart: Date | null; leaseEnd: Date | null },
  now: Date,
): Stage {
  if (!home.leaseStart || now < home.leaseStart) return "Move in";
  if (!home.leaseEnd || now <= home.leaseEnd) return "Living here";
  return "Move out";
}
