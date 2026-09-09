import type { ArtifactId, CreateRecordingInput, UserId } from "@denser/contracts";
import { deleteAttachmentRow } from "../attachments/repository.js";
import * as artifactRepository from "../artifacts/repository.js";
import { resolveArtifactFiling } from "../artifacts/resolve-artifact-filing.js";
import { getPort } from "../../ports/container.js";
import {
  canManageSpace,
  requireArtifactAccess,
} from "../tenancy/access.js";
import { toRecordingView } from "./mapper.js";
import * as recordingRepository from "./repository.js";

async function mapRecording(artifactRow: NonNullable<Awaited<ReturnType<typeof requireArtifactAccess>>>) {
  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactRow.id);
  if (!recordingRow) return null;
  const url = await getPort("blobStore").getUrl(recordingRow.storageKey);
  return toRecordingView(artifactRow, recordingRow, url);
}

async function canHardDeleteRecording(
  userId: UserId,
  row: NonNullable<Awaited<ReturnType<typeof requireArtifactAccess>>>,
): Promise<boolean> {
  if (row.createdBy === userId) return true;
  if (row.locationKind === "space" && row.spaceId) {
    return canManageSpace(userId, row.spaceId);
  }
  return false;
}

export async function createRecording(userId: UserId, input: CreateRecordingInput) {
  const attachmentRow = await recordingRepository.findAttachmentById(input.attachmentId);
  if (!attachmentRow || attachmentRow.uploadedBy !== userId) {
    return { ok: false as const, reason: "not_found" as const };
  }
  if ((await recordingRepository.countAttachmentJoins(attachmentRow.id)) > 0) {
    return { ok: false as const, reason: "attachment_in_use" as const };
  }

  const filingResult = await resolveArtifactFiling(userId, {
    spaceId: input.spaceId,
    locationKind: input.locationKind,
    locationId: input.locationId,
  });
  if (!filingResult.ok) {
    return {
      ok: false as const,
      reason:
        filingResult.reason === "invalid_location"
          ? ("invalid_location" as const)
          : ("not_found" as const),
    };
  }
  const { filing } = filingResult;

  const title =
    input.title?.trim() ||
    attachmentRow.originalFilename.replace(/\.[^.]+$/, "") ||
    "Recording";

  const artifactRow = await artifactRepository.insertRecordingArtifact({
    title,
    spaceId: filing.spaceId,
    rootSpaceId: filing.rootSpaceId,
    createdBy: userId,
    locationKind: filing.locationKind,
    locationId: filing.locationId,
  });

  const recordedAt = input.recordedAt ? new Date(input.recordedAt) : new Date();
  if (!attachmentRow.storageKey) {
    return { ok: false as const, reason: "not_found" as const };
  }
  await recordingRepository.insertRecordingRow({
    artifactId: artifactRow.id,
    storageKey: attachmentRow.storageKey,
    mimeType: attachmentRow.mimeType,
    originalFilename: attachmentRow.originalFilename,
    byteSize: attachmentRow.byteSize,
    recordedAt,
    recordedBy: userId,
  });

  // Transfer ownership: drop attachment metadata row; keep object bytes.
  await deleteAttachmentRow(attachmentRow.id);

  const recording = await mapRecording(artifactRow);
  if (!recording) {
    return { ok: false as const, reason: "not_found" as const };
  }
  return { ok: true as const, recording };
}

export async function getRecording(userId: UserId, artifactId: ArtifactId) {
  const artifactRow = await requireArtifactAccess(userId, artifactId);
  if (!artifactRow || artifactRow.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }
  const recording = await mapRecording(artifactRow);
  if (!recording) {
    return { ok: false as const, reason: "not_found" as const };
  }
  return { ok: true as const, recording };
}

export async function deleteRecording(userId: UserId, artifactId: ArtifactId) {
  const artifactRow = await requireArtifactAccess(userId, artifactId);
  if (!artifactRow || artifactRow.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }
  if (!(await canHardDeleteRecording(userId, artifactRow))) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactId);
  if (!recordingRow) {
    return { ok: false as const, reason: "not_found" as const };
  }

  const storageKey = recordingRow.storageKey;
  await artifactRepository.deleteArtifactById(artifactId);

  try {
    await getPort("blobStore").deleteObject(storageKey);
  } catch {
    // Best-effort blob erase; orphan sweep can reclaim later if configured.
  }

  return { ok: true as const };
}
