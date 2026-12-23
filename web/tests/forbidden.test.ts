/**
 * "Forbidden" tests: user B must not be able to read or change user A's records.
 *
 * The database is faked, so no real data is touched. The fake records every SQL query.
 * For another user's record it returns no rows, as Postgres would once the query
 * filters by owner. Each test checks that the filter is there AND that nothing is written.
 */
import { getTableColumns } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pg-proxy";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { photos } from "@/lib/db/schema";

const USER_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const HOME_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const ROOM_A = "11111111-1111-4111-8111-111111111111";
const PHOTO_A = "22222222-2222-4222-8222-222222222222";
const PHOTO_A2 = "33333333-3333-4333-8333-333333333333";

const fake = vi.hoisted(() => ({
  queries: [] as { sql: string; params: unknown[] }[],
  results: [] as unknown[][][], // rows to return, one entry per query; then none
  storage: vi.fn(),
  compare: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/db", () => ({
  db: drizzle(async (sql, params) => {
    fake.queries.push({ sql, params });
    return { rows: fake.results.shift() ?? [] };
  }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: USER_B, email: "b@example.test" } } }) },
    storage: { from: fake.storage },
  }),
}));
vi.mock("@/lib/ai/compare-photos", () => ({
  comparePhotos: fake.compare,
  MODEL: "test-model",
  PROMPT_VERSION: "test",
}));

import { updateHome } from "@/app/homes/[homeId]/edit/actions";
import { addRoom } from "@/app/homes/[homeId]/rooms/actions";
import { sealPhoto, startPhotoUpload } from "@/app/homes/[homeId]/rooms/[roomId]/actions";
import { comparePair, reviewFinding } from "@/app/homes/[homeId]/rooms/[roomId]/compare-actions";
import { getOwnedHome, getOwnedRoom } from "@/lib/homes/access";

/** Every ownership lookup must compare homes.owner_id with the signed-in user. */
function expectOwnerFilter({ sql, params }: { sql: string; params: unknown[] }) {
  const match = sql.match(/"homes"\."owner_id" = \$(\d+)/);
  expect(match, sql).not.toBeNull();
  expect(params[Number(match![1]) - 1]).toBe(USER_B);
}

function expectNothingWritten() {
  expect(fake.queries.filter((q) => !q.sql.startsWith("select"))).toEqual([]);
  expect(fake.storage).not.toHaveBeenCalled();
  expect(fake.compare).not.toHaveBeenCalled();
}

beforeEach(() => {
  fake.queries.length = 0;
  fake.results.length = 0;
  vi.clearAllMocks();
});

describe("user B cannot reach user A's records", () => {
  it("getOwnedHome", async () => {
    expect(await getOwnedHome(HOME_A, USER_B)).toBeNull();
    expectOwnerFilter(fake.queries[0]);
  });

  it("getOwnedRoom", async () => {
    expect(await getOwnedRoom(HOME_A, ROOM_A, USER_B)).toBeNull();
    expectOwnerFilter(fake.queries[0]);
  });

  it("updateHome", async () => {
    const form = new FormData();
    form.set("nickname", "Taken over");
    expect(await updateHome(HOME_A, {}, form)).toHaveProperty("error");
    expectOwnerFilter(fake.queries[0]);
    expectNothingWritten();
  });

  it("addRoom", async () => {
    const form = new FormData();
    form.set("name", "Kitchen");
    expect(await addRoom(HOME_A, {}, form)).toHaveProperty("error");
    expectOwnerFilter(fake.queries[0]);
    expectNothingWritten();
  });

  it("startPhotoUpload", async () => {
    const result = await startPhotoUpload({
      homeId: HOME_A,
      roomId: ROOM_A,
      kind: "move_in",
      shotLabel: "",
      contentType: "image/jpeg",
      size: 100,
    });
    expect(result.ok).toBe(false);
    expectOwnerFilter(fake.queries[0]);
    expectNothingWritten();
  });

  it("sealPhoto, even when the photo id is real", async () => {
    const userAPhoto: Record<string, unknown> = {
      id: PHOTO_A,
      homeId: HOME_A,
      roomId: ROOM_A,
      status: "uploading",
      storagePath: `${HOME_A}/${PHOTO_A}.jpg`,
    };
    fake.results.push([Object.keys(getTableColumns(photos)).map((c) => userAPhoto[c] ?? null)]);
    expect((await sealPhoto(PHOTO_A)).ok).toBe(false);
    expectOwnerFilter(fake.queries[1]); // query 0 finds the photo, query 1 checks who owns it
    expectNothingWritten();
  });

  it("comparePair", async () => {
    const result = await comparePair(HOME_A, ROOM_A, PHOTO_A, PHOTO_A2);
    expect(result.status).toBe("failed");
    expectOwnerFilter(fake.queries[0]);
    expectNothingWritten();
  });

  it("reviewFinding", async () => {
    expect(await reviewFinding(PHOTO_A, "agreed")).toEqual({ ok: false });
    expectOwnerFilter(fake.queries[0]);
    expectNothingWritten();
  });
});
