import { stages, type Stage } from "@/lib/dashboard/stage";

export function JourneyStepper({ current }: { current: Stage }) {
  const currentIndex = stages.indexOf(current);

  return (
    <div>
      <p className="text-base text-ink md:hidden">
        Step {currentIndex + 1} of {stages.length}: <span className="font-semibold">{current}</span>
      </p>
      <ol className="mt-3 grid grid-cols-5 gap-1 md:mt-0 md:gap-3">
        {stages.map((stage, i) => {
          const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "upcoming";
          return (
            <li
              key={stage}
              aria-current={state === "current" ? "step" : undefined}
              className="flex flex-col items-center gap-2 text-center md:items-start md:rounded-xl md:border md:border-border md:p-3 md:text-left"
            >
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  state === "current"
                    ? "bg-primary text-white"
                    : state === "done"
                      ? "bg-success text-white"
                      : "border-2 border-border-strong bg-surface text-ink-2"
                }`}
              >
                {state === "done" ? "✓" : i + 1}
              </span>
              <span className="sr-only md:not-sr-only md:text-sm md:font-semibold md:text-ink">{stage}</span>
              <span className="sr-only md:not-sr-only md:text-sm md:text-ink-2">
                {state === "done" ? "Done" : state === "current" ? "You are here" : "Later"}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
