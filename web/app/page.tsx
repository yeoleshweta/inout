import Link from "next/link";
import { Logo } from "@/components/app/Logo";

// Reused focus ring: 3px outline in the primary colour (WCAG 2.4.7)
const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";
// Hover and pressed feedback; the press movement is skipped when motion is turned off
const press = "transition motion-safe:active:scale-[0.98]";
const primaryButton = `inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 font-semibold text-white hover:bg-primary-hover ${press} ${ring}`;

// Only what works today. Anything not built yet goes in "Coming later".
const steps = [
  { title: "Photograph each room", text: "When you move in, add photos room by room. Label a spot, like “north wall”, so you can find it again." },
  { title: "We seal every photo", text: "Each one gets the time our server received it and a digital fingerprint of the file." },
  { title: "Compare at move-out", text: "Take the same shots again. AI suggests what changed, and you decide whether you agree." },
];

const questions = [
  { q: "What does “sealed” mean?", a: "We record when our server received the photo and a fingerprint of the file. If the file changes, the fingerprint no longer matches. It is a record of when we got the photo, not legal proof of a room's condition." },
  { q: "Does the AI decide what is damage?", a: "No. It only suggests differences. You choose Agree, Disagree or Not sure." },
  { q: "Do I have to give my street address?", a: "No. A nickname like “Oak Street apartment” is enough." },
  { q: "Can I use it on my phone?", a: "Yes. It works in your phone's browser, and you can add it to your home screen. It needs an internet connection." },
];

export default function Home() {
  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <Link href="/" aria-label="InOut home" className={`inline-flex min-h-11 items-center rounded-lg ${ring}`}>
            <Logo />
          </Link>
          <nav aria-label="Account">
            <Link href="/signin" className={`inline-flex min-h-11 items-center rounded-lg px-4 font-semibold text-ink hover:bg-primary-tint ${press} ${ring}`}>
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main id="main">
        <section aria-labelledby="hero-title" className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-2 lg:py-20">
          <div className="flex flex-col items-start gap-6">
            <p className="text-sm font-semibold text-accent">For Pennsylvania renters</p>
            <h1 id="hero-title" className="font-sans text-4xl font-normal uppercase leading-[1.05] tracking-tight md:text-6xl lg:text-5xl xl:text-6xl">
              Document your <span className="block font-display font-medium">move-in.</span> Protect your{" "}
              <span className="block font-display font-medium">deposit.</span>
            </h1>
            <p className="max-w-md text-lg text-ink-2">
              Photograph your rental room by room, then compare the same spots when you leave.
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/signup" className={primaryButton}>Create an account</Link>
              <a href="#how" className={`inline-flex min-h-12 items-center justify-center rounded-xl border border-border-strong bg-surface px-6 font-semibold text-ink hover:bg-primary-tint ${press} ${ring}`}>
                See how it works
              </a>
            </div>
          </div>

          {/* Illustration only: the same wall at move-in and move-out */}
          <figure className="m-0 rounded-[28px] bg-linear-to-b from-sky to-blush p-4 sm:p-8">
            <svg viewBox="0 0 400 260" className="w-full" role="img" aria-label="Drawing of the same wall twice. At move-out there is a new mark that was not there at move-in.">
              {[0, 208].map((x) => (
                <g key={x} transform={`translate(${x} 0)`}>
                  <rect width="192" height="260" rx="18" fill="var(--surface)" />
                  <rect x="28" y="40" width="70" height="80" rx="6" fill="var(--primary-tint)" stroke="var(--border-strong)" strokeWidth="2" />
                  <path d="M63 40v80M28 80h70" stroke="var(--border-strong)" strokeWidth="2" />
                  <rect x="24" y="166" width="144" height="42" rx="12" fill="var(--clay)" />
                  <path d="M38 208v18M154 208v18" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" />
                </g>
              ))}
              <path d="M334 90l14 12-8 6 16 14" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="344" cy="106" r="28" fill="none" stroke="var(--danger)" strokeWidth="3" strokeDasharray="7 5" />
            </svg>
            <figcaption className="mt-3 grid grid-cols-2 gap-4 text-center font-semibold text-ink">
              <span>Move-in</span>
              <span>Move-out</span>
            </figcaption>
          </figure>
        </section>

        <section id="how" aria-labelledby="how-title" className="mx-auto max-w-6xl scroll-mt-4 px-6 py-12">
          <h2 id="how-title" className="font-display text-4xl font-semibold">How it works</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-[28px] bg-surface p-6">
                <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-primary font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-[28px] bg-accent p-6 text-white">
            <h3 className="text-xl font-bold">Coming later</h3>
            <p className="mt-2">A deposit deadline tracker and a letter you can send with your photos. Neither is available yet.</p>
          </div>
        </section>

        <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-6 py-12">
          <h2 id="faq-title" className="font-display text-4xl font-semibold">Common questions</h2>
          <div className="mt-6 space-y-3">
            {questions.map(({ q, a }) => (
              <details key={q} className="group rounded-2xl bg-surface">
                <summary className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 font-semibold hover:bg-primary-tint [&::-webkit-details-marker]:hidden ${ring}`}>
                  {q}
                  <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="px-5 pb-5 text-ink-2">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="start-title" className="mx-auto max-w-6xl px-6 pb-16">
          <div className="flex flex-col items-center gap-5 rounded-[28px] bg-linear-to-b from-sky to-blush px-6 py-12 text-center">
            <h2 id="start-title" className="font-display text-4xl font-semibold">Start with your first room</h2>
            <Link href="/signup" className={primaryButton}>Create an account</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <p className="mx-auto max-w-6xl px-6 py-6 text-sm text-ink-2">
          InOut helps you keep records. It is general information, not legal advice.
        </p>
      </footer>
    </>
  );
}
