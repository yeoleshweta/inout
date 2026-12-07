"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateHome, type EditHomeState } from "./actions";

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";
const field = `min-h-11 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-2 ${ring}`;
const label = "mb-1.5 block text-sm font-semibold text-ink";

export type HomeDefaults = {
  nickname: string;
  leaseStart: string;
  leaseEnd: string;
  moveOutDate: string;
  depositAmount: string;
};

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`min-h-11 w-full rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover disabled:opacity-60 sm:w-auto ${ring}`}
    >
      {pending ? "Saving…" : "Save changes"}
    </button>
  );
}

export function EditHomeForm({ homeId, defaults }: { homeId: string; defaults: HomeDefaults }) {
  const [state, formAction] = useActionState(updateHome.bind(null, homeId), {} as EditHomeState);

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.error && (
        <div role="alert" className="rounded-lg border border-danger bg-surface p-3 text-sm text-danger">
          <strong className="font-semibold">Check this: </strong>
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="nickname" className={label}>
          Nickname <span className="font-normal text-ink-2">(required)</span>
        </label>
        <input id="nickname" name="nickname" type="text" defaultValue={defaults.nickname} required className={field} />
      </div>

      <fieldset>
        <legend className={label}>Lease dates</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="leaseStart" className="mb-1 block text-sm text-ink-2">Start</label>
            <input id="leaseStart" name="leaseStart" type="date" defaultValue={defaults.leaseStart} className={field} />
          </div>
          <div>
            <label htmlFor="leaseEnd" className="mb-1 block text-sm text-ink-2">End</label>
            <input id="leaseEnd" name="leaseEnd" type="date" defaultValue={defaults.leaseEnd} className={field} />
          </div>
        </div>
      </fieldset>

      <div>
        <label htmlFor="moveOutDate" className={label}>
          Move-out date <span className="font-normal text-ink-2">(when you hand back the keys)</span>
        </label>
        <input
          id="moveOutDate"
          name="moveOutDate"
          type="date"
          defaultValue={defaults.moveOutDate}
          aria-describedby="moveOutDate-hint"
          className={field}
        />
        <p id="moveOutDate-hint" className="mt-1 text-sm text-ink-2">
          Leave it empty until you know it. You can change it later.
        </p>
      </div>

      <div>
        <label htmlFor="depositAmount" className={label}>Deposit amount, in dollars</label>
        <input
          id="depositAmount"
          name="depositAmount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          defaultValue={defaults.depositAmount}
          placeholder="1500.00"
          className={field}
        />
      </div>

      <SaveButton />
    </form>
  );
}
