import type {
  AttachmentId,
  ArtifactId,
  TranscriptionId,
  TranscriptionSegment,
  TranscriptionSource,
  TranscriptionStatus,
  UserId,
} from "@denser/contracts";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { attachment, messageAttachment } from "../../db/schema/attachment.js";
import { messageDraftAttachment } from "../../db/schema/message-draft.js";
import { recording } from "../../db/schema/recording.js";
import { transcription, type TranscriptionRow } from "../../db/schema/transcription.js";
import { scheduledJobAttachment } from "../../db/schema/scheduled-job.js";

export type RecordingRow = typeof recording.$inferSelect;
export type { TranscriptionRow };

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

export async function findTranscriptionById(
  id: TranscriptionId,
): Promise<TranscriptionRow | undefined> {
  return db.query.transcription.findFirst({ where: eq(transcription.id, id) });
}

export async function findTranscriptionForRecording(
  artifactId: ArtifactId,
): Promise<TranscriptionRow | undefined> {
  const recordingRow = await findRecordingByArtifactId(artifactId);
  if (!recordingRow?.transcriptionId) return undefined;
  return findTranscriptionById(recordingRow.transcriptionId);
}

export async function findRecordingByTranscriptionId(
  transcriptionId: TranscriptionId,
): Promise<RecordingRow | undefined> {
  return db.query.recording.findFirst({
    where: eq(recording.transcriptionId, transcriptionId),
  });
}

type DbExecutor = typeof db;
type Tx = Parameters<Parameters<DbExecutor["transaction"]>[0]>[0];

export type MarkTranscriptionPendingOptions = {
  /** Called inside the same transaction that marks pending (ADR 0004). */
  onBecamePending?: (tx: Tx, artifactId: ArtifactId) => Promise<void>;
  /** Re-run even when the transcript is already ready (ready → pending). */
  regenerate?: boolean;
};

/**
 * Atomically move none/failed → pending (or ready → pending with regenerate).
 * Creates a Transcription row when none exists. Pending is an idempotent no-op;
 * ready without regenerate stays a no-op.
 */
export async function markTranscriptionPendingIfIdle(
  artifactId: ArtifactId,
  options: MarkTranscriptionPendingOptions = {},
): Promise<
  { recording: RecordingRow; transcription: TranscriptionRow; becamePending: boolean } | undefined
> {
  const recordingRow = await findRecordingByArtifactId(artifactId);
  if (!recordingRow) return undefined;

  if (recordingRow.transcriptionId) {
    const existing = await findTranscriptionById(recordingRow.transcriptionId);
    if (!existing) return undefined;
    if (existing.status === "pending" || (existing.status === "ready" && !options.regenerate)) {
      return { recording: recordingRow, transcription: existing, becamePending: false };
    }

    return db.transaction(async (tx) => {
      const fromStatuses: TranscriptionStatus[] =
        options.regenerate === true ? ["none", "failed", "ready"] : ["none", "failed"];
      const [updated] = await tx
        .update(transcription)
        .set({
          status: "pending",
          source: null,
          segments: [],
          updatedAt: new Date(),
        })
        .where(and(eq(transcription.id, existing.id), inArray(transcription.status, fromStatuses)))
        .returning();
      if (!updated) {
        const latest = await tx.query.transcription.findFirst({
          where: eq(transcription.id, existing.id),
        });
        if (!latest) return undefined;
        return { recording: recordingRow, transcription: latest, becamePending: false };
      }
      if (options.onBecamePending) {
        await options.onBecamePending(tx, artifactId);
      }
      return { recording: recordingRow, transcription: updated, becamePending: true };
    });
  }

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(transcription)
      .values({ status: "pending", segments: [] })
      .returning();
    if (!created) throw new Error("Failed to create transcription row");

    const [linked] = await tx
      .update(recording)
      .set({ transcriptionId: created.id })
      .where(and(eq(recording.artifactId, artifactId), sql`${recording.transcriptionId} is null`))
      .returning();

    if (!linked) {
      // Race: another request linked first — drop orphan and return current.
      await tx.delete(transcription).where(eq(transcription.id, created.id));
      const current = await tx.query.recording.findFirst({
        where: eq(recording.artifactId, artifactId),
      });
      if (!current?.transcriptionId) return undefined;
      const linkedTranscription = await tx.query.transcription.findFirst({
        where: eq(transcription.id, current.transcriptionId),
      });
      if (!linkedTranscription) return undefined;
      // Do not enqueue on race — the winner of the race owns enqueue.
      return {
        recording: current,
        transcription: linkedTranscription,
        becamePending: false,
      };
    }

    if (options.onBecamePending) {
      await options.onBecamePending(tx, artifactId);
    }
    return { recording: linked, transcription: created, becamePending: true };
  });
}

/** pending → ready with segments. No-op if not pending. */
export async function markTranscriptionReady(
  artifactId: ArtifactId,
  segments: TranscriptionSegment[],
  source: TranscriptionSource = "whisper",
): Promise<TranscriptionRow | undefined> {
  const recordingRow = await findRecordingByArtifactId(artifactId);
  if (!recordingRow?.transcriptionId) return undefined;

  const [updated] = await db
    .update(transcription)
    .set({
      status: "ready",
      source,
      segments,
      updatedAt: new Date(),
    })
    .where(
      and(eq(transcription.id, recordingRow.transcriptionId), eq(transcription.status, "pending")),
    )
    .returning();
  return updated;
}

/** pending → failed (clears segments). No-op if not pending. */
export async function markTranscriptionFailed(
  artifactId: ArtifactId,
): Promise<TranscriptionRow | undefined> {
  const recordingRow = await findRecordingByArtifactId(artifactId);
  if (!recordingRow?.transcriptionId) return undefined;

  const [updated] = await db
    .update(transcription)
    .set({
      status: "failed",
      source: null,
      segments: [],
      updatedAt: new Date(),
    })
    .where(
      and(eq(transcription.id, recordingRow.transcriptionId), eq(transcription.status, "pending")),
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
  const [jobs] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(scheduledJobAttachment)
    .where(eq(scheduledJobAttachment.attachmentId, attachmentId));
  return (messages?.count ?? 0) + (drafts?.count ?? 0) + (jobs?.count ?? 0);
}
