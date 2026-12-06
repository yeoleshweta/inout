export type StatusItem = { state: "done" | "todo" | "info"; label: string; text: string };

const stateWord = { done: "Done", todo: "To do", info: "Info" } as const;
const glyph = { done: "✓", todo: "!", info: "i" } as const;
const tone = {
  done: "bg-success text-white",
  todo: "bg-warning text-white",
  info: "bg-primary text-white",
} as const;

export function StatusStrip({ items }: { items: StatusItem[] }) {
  return (
    <ul className="mt-5 divide-y divide-border rounded-xl border border-border bg-surface">
      {items.map((item) => (
        <li key={item.label} className="flex gap-3 p-3 md:p-4">
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${tone[item.state]}`}
          >
            {glyph[item.state]}
          </span>
          <p className="text-base text-ink">
            <span className="font-semibold">{item.label}: </span>
            <span className="sr-only">{stateWord[item.state]}. </span>
            {item.text}
          </p>
        </li>
      ))}
    </ul>
  );
}
