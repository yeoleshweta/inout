/**
 * InOut mark: one home in two halves. The solid half is move-in, the outlined half is move-out.
 * The same shape is used for the app icons (app/icon.svg).
 */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-ink">
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 3.2V21H5a2 2 0 0 1-2-2v-8.8z" fill="currentColor" />
        <path d="M13.9 5.4l6.2 5.3V19a1.1 1.1 0 0 1-1.1 1.1h-5.1z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <span className="text-xl font-bold tracking-tight">InOut</span>
    </span>
  );
}
