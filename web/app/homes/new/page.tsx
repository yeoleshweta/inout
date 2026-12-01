import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NewHomeForm } from "./new-home-form";

export default async function NewHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/signin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-semibold text-white">Add a home</h1>
        <NewHomeForm />
      </div>
    </main>
  );
}