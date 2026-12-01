import Link from "next/link";

// Reused focus ring: 3px outline in the primary colour (WCAG 2.4.7)
const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

// The five stages of the deposit journey, from the design doc
const journey = [
  { label: "Move-in record", detail: "Photograph each room the day you arrive", current: true },
  { label: "Living here", detail: "Your record stays safe while you live there", current: false },
  { label: "Move-out record", detail: "Re-shoot each room the day you leave", current: false },
  { label: "Compare", detail: "Before and after, side by side", current: false },
  { label: "Deposit back", detail: "Track the deadline and build your letter", current: false },
];

const promises = [
  "Photos are sealed with the server's time and a digital fingerprint",
  "AI suggests differences. You make the final call",
  "No street address needed",
];

export default function Home() {
  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <Link href="/" className={`flex items-center gap-2.5 rounded-lg ${ring}`}>
            <span className="flex size-9 items-center justify-center rounded-[9px] bg-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 11l9-7 9 7" />
                <path d="M5 10v10h14V10" />
                <path d="M10 20v-6h4v6" />
              </svg>
            </span>
            <span className="text-xl font-bold tracking-tight">InOut</span>
          </Link>

          <nav aria-label="Account" className="flex items-center gap-2">
            <Link
              href="/signin"
              className={`flex min-h-11 items-center rounded-lg px-4 font-medium text-ink transition-colors hover:bg-primary-tint ${ring}`}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className={`flex min-h-11 items-center rounded-lg border border-border-strong px-4 font-medium text-ink transition-colors hover:bg-primary-tint ${ring}`}
            >
              Create an account
            </Link>
          </nav>
        </div>
      </header>

      <main id="main">
        <section
          aria-labelledby="hero-title"
          className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24"
        >
          <div className="flex flex-col gap-6">
            <p className="text-sm font-semibold text-primary">For Pennsylvania renters</p>
            <h1
              id="hero-title"
              className="text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl"
            >
              Document your move-in. Get your full deposit back.
            </h1>
            <p className="max-w-xl text-lg text-ink-2">
              InOut helps you photograph every room when you move in, keeps those photos safe
              and time-stamped, and helps you compare them at move-out. If your landlord keeps
              part of your deposit, you have clear evidence and a plain-language guide to what
              happens next.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className={`flex min-h-12 items-center rounded-xl bg-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-hover ${ring}`}
              >
                Create an account
              </Link>
              <Link
                href="/signin"
                className={`flex min-h-12 items-center rounded-xl border border-border-strong bg-surface px-5 py-3 font-medium text-ink transition-colors hover:bg-primary-tint ${ring}`}
              >
                Sign in
              </Link>
            </div>

            <ul className="flex flex-col gap-2.5">
              {promises.map((text) => (
                <li key={text} className="flex items-start gap-2.5 text-ink-2">
                  <svg className="mt-1 shrink-0 text-success" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <figure
            aria-label="Example of the InOut deposit journey"
            className="m-0 rounded-[20px] border border-border bg-surface p-6 sm:p-8"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Your deposit journey</h2>
              <span className="rounded-full bg-primary-tint px-3 py-1 text-sm font-semibold text-primary">
                Example
              </span>
            </div>

            <ol className="flex flex-col gap-4">
              {journey.map((step, i) => (
                <li key={step.label} className="flex items-start gap-3">
                  {step.current ? (
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                      {i + 1}
                    </span>
                  ) : (
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border-strong text-sm font-semibold text-ink-2">
                      {i + 1}
                    </span>
                  )}
                  <div>
                    <p className="font-semibold">
                      {step.label}
                      <span className="sr-only">
                        {step.current ? ", current step" : ", not started"}
                      </span>
                    </p>
                    <p className="text-sm text-ink-2">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-start gap-3.5 rounded-[14px] bg-accent-tint p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface text-accent">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
              </span>
              <div>
                <p className="font-semibold">Next: photograph your first room</p>
                <p className="text-[15px] text-ink-2">
                  Each photo is sealed the moment you take it.
                </p>
              </div>
            </div>
          </figure>
        </section>
      </main>
    </>
  );
}