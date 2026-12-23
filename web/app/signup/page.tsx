import Link from "next/link";
import { Logo } from "@/components/app/Logo";
import { SignUpForm } from "./signup-form";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-b from-sky to-blush px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] bg-surface p-6 sm:p-10">
        <Link href="/" className="mb-6 inline-flex min-h-11 items-center rounded-lg focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary">
          <Logo />
        </Link>
        <h1 className="mb-6 text-4xl font-semibold text-ink">Create your account</h1>
        <SignUpForm />
      </div>
    </main>
  );
}