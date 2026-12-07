import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { getOwnedHome, getSignedInUser } from "@/lib/homes/access";
import { EditHomeForm } from "./edit-home-form";

type Props = { params: Promise<{ homeId: string }> };

/** A Date stored as midnight UTC back to "YYYY-MM-DD" for a date input. */
const toInput = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function EditHomePage({ params }: Props) {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-8 md:px-6 md:py-12">
      <Suspense fallback={<p className="text-ink-2">Loading…</p>}>
        <EditHome params={params} />
      </Suspense>
    </main>
  );
}

async function EditHome({ params }: Props) {
  await connection();
  const { homeId } = await params;
  const { user } = await getSignedInUser();
  if (!user) redirect("/signin");
  const home = await getOwnedHome(homeId, user.id);
  if (!home) notFound();

  return (
    <>
      <Link
        href={`/homes/${home.id}`}
        className={`inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline ${ring}`}
      >
        ← Back to {home.nickname}
      </Link>
      <h1 className="mt-2 text-3xl font-bold text-ink">Edit home details</h1>
      <p className="mt-2 text-base text-ink-2">Dates help us show where you are in your deposit journey.</p>
      <div className="mt-6 rounded-2xl border border-border bg-surface p-5 md:p-8">
        <EditHomeForm
          homeId={home.id}
          defaults={{
            nickname: home.nickname,
            leaseStart: toInput(home.leaseStart),
            leaseEnd: toInput(home.leaseEnd),
            moveOutDate: toInput(home.moveOutDate),
            depositAmount: home.depositAmountCents != null ? (home.depositAmountCents / 100).toFixed(2) : "",
          }}
        />
      </div>
    </>
  );
}
