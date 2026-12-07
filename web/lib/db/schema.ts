import { pgTable, uuid, text, timestamp, integer, index, unique, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  displayName: text("display_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const homes = pgTable("homes", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  nickname: text("nickname").notNull(),
  stateCode: text("state_code").notNull().default("PA"),
  leaseStart: timestamp("lease_start", { mode: "date" }),
  leaseEnd: timestamp("lease_end", { mode: "date" }),
  moveOutDate: timestamp("move_out_date", { mode: "date" }),
  depositAmountCents: integer("deposit_amount_cents"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const homeMembers = pgTable("home_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  homeId: uuid("home_id")
    .notNull()
    .references(() => homes.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["owner", "roommate"] }).notNull().default("owner"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rooms = pgTable(
  "rooms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    homeId: uuid("home_id")
      .notNull()
      .references(() => homes.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull().default(0),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("rooms_home_id_idx").on(t.homeId),
    unique("rooms_home_id_name_unique").on(t.homeId, t.name),
  ],
);

export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    homeId: uuid("home_id")
      .notNull()
      .references(() => homes.id, { onDelete: "cascade" }),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["move_in", "move_out"] }).notNull(),
    shotLabel: text("shot_label"),
    storagePath: text("storage_path").notNull().unique(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes"),
    status: text("status", { enum: ["uploading", "sealed"] }).notNull().default("uploading"),
    sha256: text("sha256"),
    receivedAt: timestamp("received_at", { withTimezone: true }),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("photos_room_id_idx").on(t.roomId),
    index("photos_home_id_idx").on(t.homeId),
  ],
);

export const comparisons = pgTable(
  "comparisons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    homeId: uuid("home_id")
      .notNull()
      .references(() => homes.id, { onDelete: "cascade" }),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    moveInPhotoId: uuid("move_in_photo_id")
      .notNull()
      .references(() => photos.id, { onDelete: "cascade" }),
    moveOutPhotoId: uuid("move_out_photo_id")
      .notNull()
      .references(() => photos.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["done", "not_comparable"] }).notNull(),
    note: text("note"),
    modelName: text("model_name").notNull(),
    promptVersion: text("prompt_version").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("comparisons_room_id_idx").on(t.roomId),
    unique("comparisons_pair_prompt_unique").on(t.moveInPhotoId, t.moveOutPhotoId, t.promptVersion),
  ],
);

export const findings = pgTable(
  "findings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    comparisonId: uuid("comparison_id")
      .notNull()
      .references(() => comparisons.id, { onDelete: "cascade" }),
    location: text("location").notNull(),
    whatChanged: text("what_changed").notNull(),
    category: text("category").notNull(),
    severity: text("severity", { enum: ["minor", "moderate", "major"] }).notNull(),
    confidence: text("confidence", { enum: ["low", "medium", "high"] }).notNull(),
    confidenceReason: text("confidence_reason").notNull(),
    mayBeNormalWear: boolean("may_be_normal_wear").notNull(),
    reviewStatus: text("review_status", { enum: ["pending", "agreed", "disagreed", "unsure"] })
      .notNull()
      .default("pending"),
    reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("findings_comparison_id_idx").on(t.comparisonId)],
);

