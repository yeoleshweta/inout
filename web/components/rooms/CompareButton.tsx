"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { comparePair } from "@/app/homes/[homeId]/rooms/[roomId]/compare-actions";

type PairIds = { moveInPhotoId: string; moveOutPhotoId: string };

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

export function CompareButton({ homeId, roomId, pairs }: { homeId: string; roomId: string; pairs: PairIds[] }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);
  const [issues, setIssues] = useState<string[]>([]);

  async function run() {
    setRunning(true);
    setDone(0);
    setIssues([]);
    for (const p of pairs) {
      const r = await comparePair(homeId, roomId, p.moveInPhotoId, p.moveOutPhotoId);
      if (r.status === "failed" && r.message) setIssues((prev) => [...prev, r.message as string]);
      setDone((n) => n + 1);
    }
    setRunning(false);
    router.refresh();
  }

  if (pairs.length === 0) return null;

  return (
    <div>
      <button
        type="button"
        onClick={run}
        disabled={running}
        className={`min-h-11 w-full rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover disabled:opacity-60 sm:w-auto ${ring}`}
      >
        {running ? `Comparing… ${done} of ${pairs.length}` : `Compare ${pairs.length} pair${pairs.length === 1 ? "" : "s"}`}
      </button>
      <p role="status" aria-live="polite" className="mt-2 text-sm text-ink-2">
        {running
          ? `Comparing pair ${Math.min(done + 1, pairs.length)} of ${pairs.length}. This can take a few seconds per pair.`
          : ""}
      </p>
      {issues.length > 0 && (
        <ul role="alert" className="mt-2 list-disc pl-5 text-sm text-danger">
          {issues.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
