"use client";

import { useState, useTransition } from "react";
import { reviewFinding, type ReviewStatus } from "@/app/homes/[homeId]/rooms/[roomId]/compare-actions";

export type FindingView = {
  id: string;
  location: string;
  whatChanged: string;
  severity: "minor" | "moderate" | "major";
  confidence: "low" | "medium" | "high";
  confidenceReason: string;
  mayBeNormalWear: boolean;
  reviewStatus: ReviewStatus;
};

const size = { minor: "Small", moderate: "Medium", major: "Large" } as const;
const options = [
  { value: "agreed", label: "Agree" },
  { value: "disagreed", label: "Disagree" },
  { value: "unsure", label: "Not sure" },
] as const;
const saved = { agreed: "You agreed.", disagreed: "You disagreed.", unsure: "You marked this as not sure." } as const;

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

export function FindingCard({ finding }: { finding: FindingView }) {
  const [status, setStatus] = useState<ReviewStatus>(finding.reviewStatus);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function choose(next: ReviewStatus) {
    setError("");
    startTransition(async () => {
      const r = await reviewFinding(finding.id, next);
      if (r.ok) setStatus(next);
      else setError("We couldn't save that. Try again.");
    });
  }

  return (
    <li className="rounded-xl border border-border bg-surface p-4">
      <p className="inline-block rounded-full bg-primary-tint px-2 py-0.5 text-sm font-semibold text-primary">
        Suggestion (AI)
      </p>
      <h4 className="mt-2 text-base font-semibold text-ink">{finding.location}</h4>
      <p className="mt-1 text-ink">{finding.whatChanged}</p>
      <p className="mt-2 text-sm text-ink-2">
        Size of change: {size[finding.severity]}. How sure the software is: {finding.confidence}. {finding.confidenceReason}
      </p>
      {finding.mayBeNormalWear && <p className="mt-1 text-sm text-ink-2">This may be normal wear and tear.</p>}

      <div role="group" aria-label={`Your decision on: ${finding.location}`} className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={status === o.value}
            disabled={pending}
            onClick={() => choose(o.value)}
            className={`min-h-11 rounded-lg border-2 px-4 font-semibold disabled:opacity-60 ${ring} ${
              status === o.value ? "border-primary bg-primary-tint text-ink" : "border-border-strong bg-surface text-ink"
            }`}
          >
            {status === o.value ? "✓ " : ""}
            {o.label}
          </button>
        ))}
        {status !== "pending" && (
          <button
            type="button"
            onClick={() => choose("pending")}
            disabled={pending}
            className={`min-h-11 px-3 font-semibold text-primary underline ${ring}`}
          >
            Change my answer
          </button>
        )}
      </div>
      <p role="status" className="mt-2 text-sm text-ink-2">
        {pending ? "Saving…" : status === "pending" ? "Waiting for your decision." : `${saved[status]} You can change this any time.`}
      </p>
      {error && (
        <p role="alert" className="mt-1 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </li>
  );
}
