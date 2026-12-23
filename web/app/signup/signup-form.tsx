"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { signup, type SignUpState } from "./actions";

const initialState: SignUpState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-11 w-full rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Signing up…" : "Sign up"}
    </button>
  );
}

export function SignUpForm() {
  const [state, formAction] = useActionState(signup, initialState);

  if (state.success) {
    return (
      <div
        role="status"
        className="rounded-lg border border-success bg-surface p-4 text-sm text-success"
      >
        Check your email to confirm your account, then{" "}
        <Link href="/signin" className="underline underline-offset-2 hover:text-ink">
          sign in
        </Link>
        .
      </div>
    );
  }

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
          autoComplete="new-password"
          required
          minLength={6}
          aria-describedby="password-hint"
          className="min-h-11 w-full rounded-lg border border-border-strong bg-white px-3 py-2 text-ink placeholder:text-ink-2 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <p id="password-hint" className="mt-1.5 text-xs text-ink-2">
          At least 6 characters.
        </p>
      </div>

      <SubmitButton />

      <p className="text-center text-sm text-ink-2">
        Already have an account?{" "}
        <Link href="/signin" className="font-semibold text-primary underline underline-offset-2 hover:text-accent">
          Sign in
        </Link>
      </p>
    </form>
  );
}