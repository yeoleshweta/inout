"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createHome, type CreateHomeState } from "./actions";

const initialState: CreateHomeState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-11 w-full rounded-md bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving…" : "Save home"}
    </button>
  );
}

export function NewHomeForm() {
  const [state, formAction] = useActionState(createHome, initialState);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.error && (
        <div role="alert" className="rounded-md border border-red-700 bg-red-950/40 p-3 text-sm text-red-300">
          <strong className="font-semibold">Error:</strong> {state.error}
        </div>
      )}

      <div>
        <label htmlFor="nickname" className="mb-1.5 block text-sm font-medium text-neutral-200">
          Nickname
        </label>
        <input
          id="nickname"
          name="nickname"
          type="text"
          placeholder="Oak Street Apartment"
          required
          className="min-h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 placeholder:text-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="leaseStart" className="mb-1.5 block text-sm font-medium text-neutral-200">
            Lease start
          </label>
          <input
            id="leaseStart"
            name="leaseStart"
            type="date"
            className="min-h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          />
        </div>
        <div>
          <label htmlFor="leaseEnd" className="mb-1.5 block text-sm font-medium text-neutral-200">
            Lease end
          </label>
          <input
            id="leaseEnd"
            name="leaseEnd"
            type="date"
            className="min-h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          />
        </div>
      </div>

      <div>
        <label htmlFor="depositAmount" className="mb-1.5 block text-sm font-medium text-neutral-200">
          Deposit amount ($)
        </label>
        <input
          id="depositAmount"
          name="depositAmount"
          type="number"
          step="0.01"
          min="0"
          placeholder="1500.00"
          className="min-h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 placeholder:text-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        />
      </div>

      <SubmitButton />
    </form>
  );
}