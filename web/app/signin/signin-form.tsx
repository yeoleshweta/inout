"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { signin, type SignInState } from "./actions";

const initialState: SignInState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-11 w-full rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export function SignInForm() {
  const [state, formAction] = useActionState(signin, initialState);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-danger bg-surface p-3 text-sm text-danger"
        >
          <strong className="font-semibold">Error:</strong> {state.error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="min-h-11 w-full rounded-lg border border-border-strong bg-white px-3 py-2 text-ink placeholder:text-ink-2 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="min-h-11 w-full rounded-lg border border-border-strong bg-white px-3 py-2 text-ink placeholder:text-ink-2 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
      </div>

      <SubmitButton />

      <p className="text-center text-sm text-ink-2">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-primary underline underline-offset-2 hover:text-accent">
          Sign up
        </Link>
      </p>
    </form>
  );
}