import type { ArtifactId, AttachmentId, UserId } from "@denser/contracts";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { artifact } from "../../db/schema/artifact.js";
import { attachment, messageAttachment } from "../../db/schema/attachment.js";
import { messageDraftAttachment } from "../../db/schema/message-draft.js";
import { scheduledJobAttachment } from "../../db/schema/scheduled-job.js";
import { getPort } from "../../ports/container.js";
import * as artifactRepository from "../artifacts/repository.js";
import { findSpaceById } from "../spaces/repository.js";
import { canManageSpace } from "../tenancy/access.js";
import * as recordingRepository from "./repository.js";

type ArtifactRow = typeof artifact.$inferSelect;

/** Q13 decision without I/O — used by canHardDeleteRecording. */
export function decideHardDeleteRecording(input: {
  isCreator: boolean;
  locationKind: "space" | "artifact" | null;
  spaceVisibility: "public" | "private" | null;
  canManageSpace: boolean;
}): boolean {
  if (input.isCreator) return true;
  if (input.locationKind !== "space") return false;
  if (input.spaceVisibility !== "private") return false;
  return input.canManageSpace;
}

/** Q13: creator always; + canManage only when space-filed in a private space. */
export async function canHardDeleteRecording(userId: UserId, row: ArtifactRow): Promise<boolean> {
  if (row.createdBy === userId) return true;
  if (row.locationKind === "space" && row.spaceId) {
    const space = await findSpaceById(row.spaceId);
    return decideHardDeleteRecording({
      isCreator: false,
      locationKind: "space",
      spaceVisibility: space?.visibility ?? null,
      canManageSpace: space ? await canManageSpace(userId, row.spaceId) : false,
    });
  }
  return false;
}

export async function eraseRecordingArtifact(artifactId: ArtifactId): Promise<boolean> {
  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactId);
  if (!recordingRow) return false;

  const storageKey = recordingRow.storageKey;
  const thumbnailStorageKey = recordingRow.thumbnailStorageKey;
  await artifactRepository.deleteArtifactById(artifactId);

  const blobStore = getPort("blobStore");
  try {
    await blobStore.deleteObject(storageKey);
  } catch {
    // Best-effort; orphan sweep can reclaim later.
  }
  if (thumbnailStorageKey) {
    try {
      await blobStore.deleteObject(thumbnailStorageKey);
    } catch {
      // Best-effort.
    }
  }
  return true;
}

async function countAttachmentJoins(attachmentId: AttachmentId): Promise<number> {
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

async function countRecordingRefJoins(recordingArtifactId: ArtifactId): Promise<number> {
  const refs = await db
    .select({ id: attachment.id })
    .from(attachment)
    .where(
      and(
        eq(attachment.kind, "recording_ref"),
        eq(attachment.recordingArtifactId, recordingArtifactId),
      ),
    );
  let total = 0;
  for (const ref of refs) {
    total += await countAttachmentJoins(ref.id);
  }
  return total;
}

/**
 * Conversation/document-hosted Recording with no remaining refs → tear down + blob.
 * Space-filed Recordings survive without refs (Library).
 */
export async function maybeTeardownHostedRecording(recordingArtifactId: ArtifactId): Promise<void> {
  const row = await db.query.artifact.findFirst({
    where: eq(artifact.id, recordingArtifactId),
  });
  if (!row || row.kind !== "recording") return;
  if (row.locationKind !== "artifact") return;
  if ((await countRecordingRefJoins(recordingArtifactId)) > 0) return;
  await eraseRecordingArtifact(recordingArtifactId);
}

/** After attachment joins drop, consider teardown for recording-refs among them. */
export async function maybeTeardownHostedRecordingsForAttachments(
  attachmentIds: readonly AttachmentId[],
): Promise<void> {
  if (attachmentIds.length === 0) return;
  const refRows = await db
    .select({ recordingArtifactId: attachment.recordingArtifactId })
    .from(attachment)
    .where(
      and(eq(attachment.kind, "recording_ref"), inArray(attachment.id, [...attachmentIds])),
    );

  const recordingIds = [
    ...new Set(
      refRows
        .map((row) => row.recordingArtifactId)
        .filter((id): id is ArtifactId => id != null),
    ),
  ];
  for (const recordingId of recordingIds) {
    await maybeTeardownHostedRecording(recordingId);
  }
}
