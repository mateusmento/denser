import type {
  ArtifactId,
  CreateRecordingRefAttachmentInput,
  SpaceId,
  UserId,
} from "@denser/contracts";
import { getPort } from "../../ports/container.js";
import { requireArtifactAccess } from "../tenancy/access.js";
import { toAttachmentDtos } from "./mapper.js";
import * as recordingRepository from "../recordings/repository.js";
import * as repo from "./repository.js";

/**
 * Create a recording-ref attachment: points at a Recording, does not own its blob.
 * Soft-delete / reclaim of the join drops only this row — never Recording media.
 */
export async function createRecordingRefAttachment(
  userId: UserId,
  input: CreateRecordingRefAttachmentInput,
) {
  const recordingArtifact = await requireArtifactAccess(userId, input.recordingId);
  if (!recordingArtifact || recordingArtifact.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }

  const recordingRow = await recordingRepository.findRecordingByArtifactId(recordingArtifact.id);
  if (!recordingRow) {
    return { ok: false as const, reason: "not_found" as const };
  }

  let conversationId: ArtifactId | null = input.conversationId ?? null;
  if (conversationId) {
    const conversation = await requireArtifactAccess(userId, conversationId);
    if (!conversation || conversation.kind !== "conversation") {
      return { ok: false as const, reason: "not_found" as const };
    }
  } else if (recordingArtifact.locationKind === "artifact" && recordingArtifact.locationId) {
    conversationId = recordingArtifact.locationId as ArtifactId;
  }

  let rootSpaceId: SpaceId | null = recordingArtifact.rootSpaceId;
  if (!rootSpaceId && conversationId) {
    const conversation = await requireArtifactAccess(userId, conversationId);
    rootSpaceId = conversation?.rootSpaceId ?? null;
  }
  if (!rootSpaceId) {
    return { ok: false as const, reason: "invalid_location" as const };
  }

  const row = await repo.insertRecordingRefAttachmentRow({
    rootSpaceId,
    conversationId,
    recordingArtifactId: recordingArtifact.id,
    uploadedBy: userId,
    mimeType: recordingRow.mimeType,
    originalFilename: recordingRow.originalFilename,
    byteSize: recordingRow.byteSize,
  });

  const [attachmentDto] = await toAttachmentDtos([row], (key) =>
    getPort("blobStore").getUrl(key),
  );
  if (!attachmentDto) {
    return { ok: false as const, reason: "not_found" as const };
  }

  return { ok: true as const, attachment: attachmentDto };
}
