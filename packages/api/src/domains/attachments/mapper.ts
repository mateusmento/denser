import type { AttachmentDto, AttachmentId, ArtifactId } from "@denser/contracts";
import { eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { artifact } from "../../db/schema/artifact.js";
import { getPort } from "../../ports/container.js";
import { recordingReactionService } from "../reactions/routes.js";
import * as recordingRepository from "../recordings/repository.js";
import type { AttachmentRow } from "./repository.js";
import { attachmentOwnsBlob } from "./rules.js";

async function resolveUrl(
  row: AttachmentRow,
  getUrl: (storageKey: string) => Promise<string>,
): Promise<string> {
  if (!attachmentOwnsBlob(row.kind) || !row.storageKey) {
    return row.recordingArtifactId
      ? `/api/recordings/${row.recordingArtifactId}`
      : `/attachments/${row.id}`;
  }
  try {
    return await getUrl(row.storageKey);
  } catch {
    return `/attachments/${row.id}`;
  }
}

async function recordingSummaryFor(
  row: AttachmentRow,
  reactionCount: number | undefined,
): Promise<NonNullable<AttachmentDto["recording"]> | undefined> {
  if (row.kind !== "recording_ref" || !row.recordingArtifactId) return undefined;
  const recordingRow = await recordingRepository.findRecordingByArtifactId(row.recordingArtifactId);
  if (!recordingRow) return undefined;
  const artifactRow = await db.query.artifact.findFirst({
    where: eq(artifact.id, row.recordingArtifactId),
  });
  if (!artifactRow) return undefined;
  const blobStore = getPort("blobStore");
  const url = await blobStore.getUrl(recordingRow.storageKey);
  const thumbnailUrl = recordingRow.thumbnailStorageKey
    ? await blobStore.getUrl(recordingRow.thumbnailStorageKey)
    : null;
  return {
    id: artifactRow.id,
    title: artifactRow.title,
    mimeType: recordingRow.mimeType,
    originalFilename: recordingRow.originalFilename,
    byteSize: recordingRow.byteSize,
    url,
    thumbnailUrl,
    version: artifactRow.version,
    locationKind:
      artifactRow.locationKind === "space" || artifactRow.locationKind === "artifact"
        ? artifactRow.locationKind
        : null,
    ...(reactionCount !== undefined ? { reactionCount } : {}),
  };
}

export async function toAttachmentDtos(
  rows: readonly AttachmentRow[],
  getUrl: (storageKey: string) => Promise<string>,
): Promise<AttachmentDto[]> {
  const recordingIds = [
    ...new Set(
      rows
        .filter((row) => row.kind === "recording_ref" && row.recordingArtifactId)
        .map((row) => row.recordingArtifactId as ArtifactId),
    ),
  ];
  const reactionCounts = await recordingReactionService.loadCountsForRecordings(recordingIds);

  return Promise.all(
    rows.map(async (row): Promise<AttachmentDto> => {
      const count =
        row.recordingArtifactId != null
          ? reactionCounts.get(row.recordingArtifactId)
          : undefined;
      const recording = await recordingSummaryFor(row, count);
      const url = recording?.url ?? (await resolveUrl(row, getUrl));
      return {
        id: row.id,
        kind: row.kind === "recording_ref" ? "recording_ref" : "blob",
        rootSpaceId: row.rootSpaceId,
        conversationId: row.conversationId ?? undefined,
        recordingId: row.recordingArtifactId ?? null,
        ...(recording ? { recording } : {}),
        uploadedBy: row.uploadedBy,
        mimeType: row.mimeType,
        originalFilename: row.originalFilename,
        byteSize: row.byteSize,
        url,
        createdAt: row.createdAt.toISOString(),
      };
    }),
  );
}

export function toAttachmentIdList(rows: readonly { id: AttachmentId }[]): AttachmentId[] {
  return rows.map((r) => r.id);
}
