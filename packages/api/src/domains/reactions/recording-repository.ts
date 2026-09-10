import type { ArtifactId, UserId } from "@denser/contracts";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { recording } from "../../db/schema/recording.js";
import { recordingReaction } from "../../db/schema/recording-reaction.js";
import type { ReactionAggregateSource } from "./aggregate.js";

export type RecordingReactionRow = ReactionAggregateSource & { recordingId: ArtifactId };

function toRow(row: typeof recordingReaction.$inferSelect): RecordingReactionRow {
  return {
    recordingId: row.recordingId,
    emoji: row.emoji,
    userId: row.userId,
    reactedAt: row.reactedAt,
  };
}

async function recordingExists(recordingId: ArtifactId): Promise<boolean> {
  const [row] = await db
    .select({ artifactId: recording.artifactId })
    .from(recording)
    .where(eq(recording.artifactId, recordingId))
    .limit(1);
  return row != null;
}

async function listForRecording(recordingId: ArtifactId): Promise<RecordingReactionRow[]> {
  const rows = await db
    .select()
    .from(recordingReaction)
    .where(eq(recordingReaction.recordingId, recordingId));
  return rows.map(toRow);
}

async function listForRecordings(recordingIds: readonly ArtifactId[]): Promise<RecordingReactionRow[]> {
  if (recordingIds.length === 0) return [];
  const rows = await db
    .select()
    .from(recordingReaction)
    .where(inArray(recordingReaction.recordingId, [...recordingIds]));
  return rows.map(toRow);
}

async function countByRecordingIds(
  recordingIds: readonly ArtifactId[],
): Promise<Map<ArtifactId, number>> {
  const map = new Map<ArtifactId, number>();
  for (const id of recordingIds) map.set(id, 0);
  if (recordingIds.length === 0) return map;
  const rows = await db
    .select({
      recordingId: recordingReaction.recordingId,
      count: sql<number>`count(*)::int`,
    })
    .from(recordingReaction)
    .where(inArray(recordingReaction.recordingId, [...recordingIds]))
    .groupBy(recordingReaction.recordingId);
  for (const row of rows) {
    map.set(row.recordingId, Number(row.count));
  }
  return map;
}

async function removeReaction(input: {
  recordingId: ArtifactId;
  emoji: string;
  userId: UserId;
}): Promise<boolean> {
  const deleted = await db
    .delete(recordingReaction)
    .where(
      and(
        eq(recordingReaction.recordingId, input.recordingId),
        eq(recordingReaction.emoji, input.emoji),
        eq(recordingReaction.userId, input.userId),
      ),
    )
    .returning({ recordingId: recordingReaction.recordingId });
  return deleted.length > 0;
}

async function addReaction(input: {
  recordingId: ArtifactId;
  emoji: string;
  userId: UserId;
  reactedAt: Date;
}): Promise<void> {
  await db
    .insert(recordingReaction)
    .values({
      recordingId: input.recordingId,
      emoji: input.emoji,
      userId: input.userId,
      reactedAt: input.reactedAt,
    })
    .onConflictDoNothing();
}

export type RecordingReactionRepository = {
  recordingExists(recordingId: ArtifactId): Promise<boolean>;
  listForRecording(recordingId: ArtifactId): Promise<RecordingReactionRow[]>;
  listForRecordings(recordingIds: readonly ArtifactId[]): Promise<RecordingReactionRow[]>;
  countByRecordingIds(recordingIds: readonly ArtifactId[]): Promise<Map<ArtifactId, number>>;
  removeReaction(input: {
    recordingId: ArtifactId;
    emoji: string;
    userId: UserId;
  }): Promise<boolean>;
  addReaction(input: {
    recordingId: ArtifactId;
    emoji: string;
    userId: UserId;
    reactedAt: Date;
  }): Promise<void>;
};

export const recordingReactionRepository: RecordingReactionRepository = {
  recordingExists,
  listForRecording,
  listForRecordings,
  countByRecordingIds,
  removeReaction,
  addReaction,
};
