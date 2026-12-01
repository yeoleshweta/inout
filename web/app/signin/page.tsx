import { SignInForm } from "./signin-form";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-semibold text-white">Sign in</h1>
        <SignInForm />
      </div>
    </main>
  );
}