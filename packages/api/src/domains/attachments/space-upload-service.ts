import type {
  AttachmentDto,
  AttachmentId,
  SpaceId,
  StartSpaceUploadInput,
  UserId,
} from "@denser/contracts";
import { getPort } from "../../ports/container.js";
import { requireSpaceAccess } from "../tenancy/access.js";
import { resolveTenantRootSpaceId } from "../spaces/service.js";
import { toAttachmentDtos } from "./mapper.js";
import { deleteAttachmentRow, loadAttachment } from "./repository.js";

type SpaceUploadSession = {
  userId: UserId;
  spaceId: SpaceId;
  attachmentId: AttachmentId;
};

const sessions = new Map<string, SpaceUploadSession>();

function getSession(
  uploadId: string,
  userId: UserId,
  spaceId: SpaceId,
): SpaceUploadSession | null {
  const session = sessions.get(uploadId);
  if (!session) return null;
  if (session.userId !== userId || session.spaceId !== spaceId) return null;
  return session;
}

export type StartSpaceUploadResult =
  | { ok: true; attachmentId: AttachmentId; uploadId: string }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "upload_unavailable" };

/** Orphan upload for space-filed Recording birth (no draft join). */
export async function startSpaceUpload(
  userId: UserId,
  spaceId: SpaceId,
  input: StartSpaceUploadInput,
): Promise<StartSpaceUploadResult> {
  const space = await requireSpaceAccess(userId, spaceId);
  if (!space) {
    return { ok: false as const, reason: "not_found" as const };
  }

  let created: { attachmentId: AttachmentId; upload: { uploadId: string } };
  try {
    created = await getPort("blobStore").createUpload({
      rootSpaceId: resolveTenantRootSpaceId(space),
      uploadedBy: userId,
      filename: input.filename,
      mimeType: input.mimeType,
      byteSize: input.byteSize,
    });
  } catch {
    return { ok: false as const, reason: "upload_unavailable" as const };
  }

  sessions.set(created.upload.uploadId, {
    userId,
    spaceId,
    attachmentId: created.attachmentId,
  });

  return {
    ok: true as const,
    attachmentId: created.attachmentId,
    uploadId: created.upload.uploadId,
  };
}

export type UploadSpacePartResult =
  | { ok: true }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "invalid_part" };

export async function uploadSpacePart(
  userId: UserId,
  spaceId: SpaceId,
  uploadId: string,
  part: number,
  data: Uint8Array,
): Promise<UploadSpacePartResult> {
  const session = getSession(uploadId, userId, spaceId);
  if (!session) {
    return { ok: false as const, reason: "not_found" as const };
  }
  if (!Number.isInteger(part) || part < 1) {
    return { ok: false as const, reason: "invalid_part" as const };
  }

  const blobStore = getPort("blobStore");
  if (!blobStore.uploadPart) {
    return { ok: false as const, reason: "not_found" as const };
  }

  try {
    await blobStore.uploadPart({ uploadId, part, data });
  } catch {
    return { ok: false as const, reason: "not_found" as const };
  }

  return { ok: true as const };
}

export type CompleteSpaceUploadResult =
  | { ok: true; attachment: AttachmentDto }
  | { ok: false; reason: "not_found" };

export async function completeSpaceUpload(
  userId: UserId,
  spaceId: SpaceId,
  uploadId: string,
): Promise<CompleteSpaceUploadResult> {
  const session = getSession(uploadId, userId, spaceId);
  if (!session) {
    return { ok: false as const, reason: "not_found" as const };
  }

  try {
    await getPort("blobStore").completeUpload(uploadId);
  } catch {
    return { ok: false as const, reason: "not_found" as const };
  }

  sessions.delete(uploadId);

  const row = await loadAttachment(session.attachmentId);
  if (!row) {
    return { ok: false as const, reason: "not_found" as const };
  }

  const [attachment] = await toAttachmentDtos([row], (key) => getPort("blobStore").getUrl(key));
  if (!attachment) {
    return { ok: false as const, reason: "not_found" as const };
  }

  return { ok: true as const, attachment };
}

export type AbortSpaceUploadResult = { ok: true } | { ok: false; reason: "not_found" };

export async function abortSpaceUpload(
  userId: UserId,
  spaceId: SpaceId,
  uploadId: string,
): Promise<AbortSpaceUploadResult> {
  const session = getSession(uploadId, userId, spaceId);
  if (!session) {
    return { ok: false as const, reason: "not_found" as const };
  }

  sessions.delete(uploadId);

  try {
    await getPort("blobStore").abortUpload(uploadId);
  } catch {
    // best-effort
  }

  await deleteAttachmentRow(session.attachmentId);
  return { ok: true as const };
}

/** Test hook: clears in-memory space upload sessions between tests. */
export function resetSpaceUploadSessionsForTests(): void {
  sessions.clear();
}
