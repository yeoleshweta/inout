import { describe, expect, it, vi } from "vitest";
import { signin } from "@/app/signin/actions";
import { signup } from "@/app/signup/actions";

// An empty form must never reach Supabase
const createClient = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({ createClient }));

function form(email: string, password: string) {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  return data;
}

describe.each([
  ["sign in", signin],
  ["sign up", signup],
])("%s with a missing field", (_name, action) => {
  it.each([
    ["", ""],
    ["   ", "not-a-real-password"],
    ["renter@example.com", ""],
  ])("asks for both (email %j)", async (email, password) => {
    const result = await action({}, form(email, password));

    expect(result).toEqual({ error: "Enter your email and password." });
    expect(createClient).not.toHaveBeenCalled();
  });
});
