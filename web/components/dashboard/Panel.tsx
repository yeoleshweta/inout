import type { ReactNode } from "react";

export function Panel({
  id,
  title,
  children,
  className = "",
}: {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`rounded-2xl border border-border bg-surface p-5 md:p-6 ${className}`}
    >
      <h2 id={id} className="text-lg font-bold text-ink md:text-xl">
        {title}
      </h2>
      <div className="mt-3 space-y-2 text-base text-ink-2">{children}</div>
    </section>
  );
}
