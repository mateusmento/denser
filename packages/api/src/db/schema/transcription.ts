import type {
  TranscriptionId,
  TranscriptionSegment,
  TranscriptionSource,
  TranscriptionStatus,
} from "@denser/contracts";
import { jsonb, pgEnum, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";

/** Reuses the existing Postgres enum from recording-platform Epic G. */
export const transcriptionStatusEnum = pgEnum("recording_transcription_status", [
  "none",
  "pending",
  "ready",
  "failed",
]);

export const transcriptionSourceEnum = pgEnum("transcription_source", [
  "whisper",
  "livekit_captions",
]);

export const transcription = pgTable("transcription", {
  id: uuid("id").$type<TranscriptionId>().primaryKey().defaultRandom(),
  status: transcriptionStatusEnum("status").$type<TranscriptionStatus>().notNull().default("none"),
  source: transcriptionSourceEnum("source").$type<TranscriptionSource>(),
  segments: jsonb("segments").$type<TranscriptionSegment[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type TranscriptionRow = typeof transcription.$inferSelect;
