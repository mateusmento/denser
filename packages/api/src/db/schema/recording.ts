import type { ArtifactId, TranscriptionId, UserId } from "@denser/contracts";
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { artifact } from "./artifact.js";
import { user } from "./auth.js";
import { transcription } from "./transcription.js";

export const recording = pgTable("recording", {
  artifactId: uuid("artifact_id")
    .primaryKey()
    .$type<ArtifactId>()
    .references(() => artifact.id, { onDelete: "cascade" }),
  storageKey: text("storage_key").notNull(),
  /** JPEG first-frame thumb object key; null until generate succeeds. */
  thumbnailStorageKey: text("thumbnail_storage_key"),
  mimeType: text("mime_type").notNull(),
  originalFilename: text("original_filename").notNull(),
  byteSize: integer("byte_size").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  recordedBy: uuid("recorded_by")
    .$type<UserId>()
    .notNull()
    .references(() => user.id, { onDelete: "restrict" }),
  /** Null = never requested (embedded status none). */
  transcriptionId: uuid("transcription_id")
    .$type<TranscriptionId>()
    .references(() => transcription.id, { onDelete: "set null" }),
});
