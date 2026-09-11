import type { ArtifactId, ClientId, CommentId, UserId } from "@denser/contracts";
import { index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { artifact } from "./artifact.js";
import { user } from "./auth.js";

export const comment = pgTable(
  "comment",
  {
    id: uuid("id").primaryKey().$type<CommentId>().defaultRandom(),
    parentKind: text("parent_kind").notNull(),
    parentId: uuid("parent_id")
      .$type<ArtifactId>()
      .notNull()
      .references(() => artifact.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .$type<UserId>()
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    body: jsonb("body").$type<unknown>().notNull(),
    clientId: uuid("client_id").$type<ClientId | null>(),
    /** Milliseconds from media start when posted at playhead; null = untimed. */
    timeOffsetMs: integer("time_offset_ms"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    editedAt: timestamp("edited_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("comment_parent_created_idx").on(table.parentKind, table.parentId, table.createdAt),
  ],
);
