import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

export function AppHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div className="flex items-center gap-6">
          <Link href="/homes" aria-label="InOut overview" className={`inline-flex min-h-11 items-center rounded-lg ${ring}`}>
            <Logo />
          </Link>
          {/* On phones the logo already leads here, and this keeps the header on one row */}
          <nav aria-label="Main" className="hidden sm:block">
            <ul className="flex gap-1">
              <li>
                <Link
                  href="/homes"
                  aria-current="page"
                  className={`inline-flex min-h-11 items-center rounded-lg bg-primary-tint px-3 font-semibold text-ink ${ring}`}
                >
                  Overview
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <Suspense fallback={<AccountSkeleton />}>
          <AccountMenu />
        </Suspense>
      </div>
    </header>
  );
}

function AccountSkeleton() {
  return <div aria-hidden="true" className="h-9 w-32 animate-pulse rounded-full bg-border" />;
}