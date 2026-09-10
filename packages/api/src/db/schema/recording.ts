import type { ArtifactId, TranscriptionSegment, TranscriptionStatus, UserId } from "@denser/contracts";
import { integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { artifact } from "./artifact.js";
import { user } from "./auth.js";

export const recordingTranscriptionStatusEnum = pgEnum("recording_transcription_status", [
  "none",
  "pending",
  "ready",
  "failed",
]);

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
  /** Defaults to none — transcription is on-demand (never auto on create). */
  transcriptionStatus: recordingTranscriptionStatusEnum("transcription_status")
    .$type<TranscriptionStatus>()
    .notNull()
    .default("none"),
  transcriptionSegments: jsonb("transcription_segments")
    .$type<TranscriptionSegment[]>()
    .notNull()
    .default([]),
});
