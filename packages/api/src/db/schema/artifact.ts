import type { ArtifactId, ArtifactLocationId, ArtifactLocationKind, SpaceId, UserId } from "@denser/contracts";
import { sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, text, timestamp, uuid, boolean } from "drizzle-orm/pg-core";
import { user } from "./auth.js";
import { space } from "./space.js";

export const artifactKindEnum = pgEnum("artifact_kind", [
  "document",
  "conversation",
  "recording",
  "meeting_room",
]);

export const artifactLocationKindEnum = pgEnum("artifact_location_kind", ["space", "artifact"]);

export const artifact = pgTable(
  "artifact",
  {
    id: uuid("id").primaryKey().$type<ArtifactId>().defaultRandom(),
    kind: artifactKindEnum("kind").notNull(),
    title: text("title").notNull(),
    /** @deprecated Prefer locationKind/locationId; kept for dual-read during migrate. */
    spaceId: uuid("space_id")
      .$type<SpaceId>()
      .references(() => space.id, { onDelete: "cascade" }),
    locationKind: artifactLocationKindEnum("location_kind").$type<ArtifactLocationKind | null>(),
    /** Space id or host artifact id; no single FK (polymorphic by locationKind). */
    locationId: uuid("location_id").$type<ArtifactLocationId | null>(),
    rootSpaceId: uuid("root_space_id").$type<SpaceId>(),
    createdBy: uuid("created_by")
      .$type<UserId>()
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    version: integer("version").notNull().default(1),
    /** Distinct from Space visibility — publish for anonymous link access. */
    publicFacing: boolean("public_facing").notNull().default(false),
    publicShareToken: text("public_share_token"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("artifact_root_space_updated_idx").on(table.rootSpaceId, table.updatedAt),
    index("artifact_space_id_idx").on(table.spaceId),
    index("artifact_location_idx").on(table.locationKind, table.locationId),
    index("artifact_created_by_idx").on(table.createdBy),
    check(
      "artifact_location_invariant",
      sql`(
        (
          ${table.locationKind} IS NULL
          AND ${table.locationId} IS NULL
          AND ${table.spaceId} IS NULL
          AND ${table.rootSpaceId} IS NULL
        )
        OR (
          ${table.locationKind} = 'space'
          AND ${table.locationId} IS NOT NULL
          AND ${table.spaceId} IS NOT NULL
          AND ${table.rootSpaceId} IS NOT NULL
          AND ${table.spaceId} = ${table.locationId}
        )
        OR (
          ${table.locationKind} = 'artifact'
          AND ${table.locationId} IS NOT NULL
          AND ${table.spaceId} IS NULL
        )
      )`,
    ),
    check(
      "artifact_location_kind_id_invariant",
      sql`(
        (${table.locationKind} IS NULL AND ${table.locationId} IS NULL) OR
        (${table.locationKind} IS NOT NULL AND ${table.locationId} IS NOT NULL)
      )`,
    ),
    check(
      "artifact_public_facing_token_invariant",
      sql`(
        (${table.publicFacing} = false AND ${table.publicShareToken} IS NULL) OR
        (${table.publicFacing} = true AND ${table.publicShareToken} IS NOT NULL)
      )`,
    ),
  ],
);
