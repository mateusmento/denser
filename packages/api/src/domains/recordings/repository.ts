import type {
  AttachmentId,
  ArtifactId,
  TranscriptionSegment,
  UserId,
} from "@denser/contracts";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { attachment, messageAttachment } from "../../db/schema/attachment.js";
import { messageDraftAttachment } from "../../db/schema/message-draft.js";
import { recording } from "../../db/schema/recording.js";
import { scheduledJobAttachment } from "../../db/schema/scheduled-job.js";

export type RecordingRow = typeof recording.$inferSelect;

export async function insertRecordingRow(input: {
  artifactId: ArtifactId;
  storageKey: string;
  mimeType: string;
  originalFilename: string;
  byteSize: number;
  recordedAt: Date;
  recordedBy: UserId;
  thumbnailStorageKey?: string | null;
}): Promise<RecordingRow> {
  const [created] = await db.insert(recording).values(input).returning();
  if (!created) throw new Error("Failed to create recording row");
  return created;
}

export async function setRecordingThumbnailStorageKey(
  artifactId: ArtifactId,
  thumbnailStorageKey: string,
): Promise<void> {
  await db
    .update(recording)
    .set({ thumbnailStorageKey })
    .where(eq(recording.artifactId, artifactId));
}

export async function findRecordingByArtifactId(
  artifactId: ArtifactId,
): Promise<RecordingRow | undefined> {
  return db.query.recording.findFirst({ where: eq(recording.artifactId, artifactId) });
}

/**
 * Atomically move none/failed → pending (clears segments). If already pending/ready,
 * returns the current row without changing it (idempotent).
 */
export async function markTranscriptionPendingIfIdle(
  artifactId: ArtifactId,
): Promise<{ row: RecordingRow; becamePending: boolean } | undefined> {
  const [updated] = await db
    .update(recording)
    .set({
      transcriptionStatus: "pending",
      transcriptionSegments: [],
    })
    .where(
      and(
        eq(recording.artifactId, artifactId),
        inArray(recording.transcriptionStatus, ["none", "failed"]),
      ),
    )
    .returning();
  if (updated) return { row: updated, becamePending: true };

  const existing = await findRecordingByArtifactId(artifactId);
  if (!existing) return undefined;
  return { row: existing, becamePending: false };
}

/** pending → ready with segments. No-op if not pending. */
export async function markTranscriptionReady(
  artifactId: ArtifactId,
  segments: TranscriptionSegment[],
): Promise<RecordingRow | undefined> {
  const [updated] = await db
    .update(recording)
    .set({
      transcriptionStatus: "ready",
      transcriptionSegments: segments,
    })
    .where(
      and(eq(recording.artifactId, artifactId), eq(recording.transcriptionStatus, "pending")),
    )
    .returning();
  return updated;
}

/** pending → failed (clears segments). No-op if not pending. */
export async function markTranscriptionFailed(
  artifactId: ArtifactId,
): Promise<RecordingRow | undefined> {
  const [updated] = await db
    .update(recording)
    .set({
      transcriptionStatus: "failed",
      transcriptionSegments: [],
    })
    .where(
      and(eq(recording.artifactId, artifactId), eq(recording.transcriptionStatus, "pending")),
    )
    .returning();
  return updated;
}

export async function findRecordingByStorageKey(
  storageKey: string,
): Promise<RecordingRow | undefined> {
  return db.query.recording.findFirst({ where: eq(recording.storageKey, storageKey) });
}

export async function findAttachmentById(attachmentId: AttachmentId) {
  return db.query.attachment.findFirst({ where: eq(attachment.id, attachmentId) });
}

export async function countAttachmentJoins(attachmentId: AttachmentId): Promise<number> {
  const [messages] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(messageAttachment)
    .where(eq(messageAttachment.attachmentId, attachmentId));
  const [drafts] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(messageDraftAttachment)
    .where(eq(messageDraftAttachment.attachmentId, attachmentId));
  const [scheduled] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(scheduledJobAttachment)
    .where(eq(scheduledJobAttachment.attachmentId, attachmentId));
  return (messages?.count ?? 0) + (drafts?.count ?? 0) + (scheduled?.count ?? 0);
}
