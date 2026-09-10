import type {
  ArtifactId,
  CreateDocumentRecordingInput,
  UserId,
} from "@denser/contracts";
import { requireArtifactAccess } from "../tenancy/access.js";
import { createRecording } from "./service.js";

/**
 * Document birth path: adopt uploaded blob → Recording located on the document.
 * Body embed (TipTap) holds the association; document Files deferred until
 * attachments-on-docs exists.
 */
export async function createDocumentRecording(
  userId: UserId,
  documentId: ArtifactId,
  input: CreateDocumentRecordingInput,
) {
  const document = await requireArtifactAccess(userId, documentId);
  if (!document || document.kind !== "document") {
    return { ok: false as const, reason: "not_found" as const };
  }

  return createRecording(userId, {
    attachmentId: input.attachmentId,
    ...(input.title !== undefined ? { title: input.title } : {}),
    locationKind: "artifact",
    locationId: documentId,
  });
}
