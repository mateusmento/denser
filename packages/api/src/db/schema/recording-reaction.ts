import type { ArtifactId, UserId } from "@denser/contracts";
import { index, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth.js";
import { recording } from "./recording.js";

export const recordingReaction = pgTable(
  "recording_reaction",
  {
    recordingId: uuid("recording_id")
      .$type<ArtifactId>()
      .notNull()
      .references(() => recording.artifactId, { onDelete: "cascade" }),
    emoji: text("emoji").notNull(),
    userId: uuid("user_id").$type<UserId>().notNull().references(() => user.id, { onDelete: "cascade" }),
    reactedAt: timestamp("reacted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.recordingId, table.emoji, table.userId] }),
    index("recording_reaction_recording_idx").on(table.recordingId),
  ],
);
