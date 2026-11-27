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
      className="min-h-11 w-full rounded-md bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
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
        className="rounded-md border border-green-700 bg-green-950/40 p-4 text-sm text-green-300"
      >
        Check your email to confirm your account, then{" "}
        <Link href="/signin" className="underline underline-offset-2 hover:text-green-200">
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
          className="rounded-md border border-red-700 bg-red-950/40 p-3 text-sm text-red-300"
        >
          <strong className="font-semibold">Error:</strong> {state.error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-neutral-200">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="min-h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 placeholder:text-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-200">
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
          className="min-h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 placeholder:text-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        />
        <p id="password-hint" className="mt-1.5 text-xs text-neutral-400">
          At least 6 characters.
        </p>
      </div>

      <SubmitButton />

      <p className="text-center text-sm text-neutral-400">
        Already have an account?{" "}
        <Link href="/signin" className="text-indigo-400 underline underline-offset-2 hover:text-indigo-300">
          Sign in
        </Link>
      </p>
    </form>
  );
}