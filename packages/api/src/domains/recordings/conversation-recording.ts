import type {
  ArtifactId,
  AttachmentId,
  CreateConversationRecordingInput,
  MessageDraftId,
  UserId,
} from "@denser/contracts";
import { eq, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { messageAttachment } from "../../db/schema/attachment.js";
import { messageDraftAttachment } from "../../db/schema/message-draft.js";
import { scheduledJobAttachment } from "../../db/schema/scheduled-job.js";
import { getPort } from "../../ports/container.js";
import { createRecordingRefAttachment } from "../attachments/recording-ref.js";
import { createRecording } from "./service.js";

/**
 * Composer birth path: adopt uploaded blob → Recording @ conversation → recording-ref,
 * then attach the ref to the same draft(s) that held the upload.
 */
export async function createConversationRecording(
  userId: UserId,
  conversationId: ArtifactId,
  input: CreateConversationRecordingInput,
) {
  if ((await countHardAttachmentJoins(input.attachmentId)) > 0) {
    return { ok: false as const, reason: "attachment_in_use" as const };
  }

  const draftIds = await detachAttachmentFromDrafts(input.attachmentId);

  const created = await createRecording(userId, {
    attachmentId: input.attachmentId,
    ...(input.title !== undefined ? { title: input.title } : {}),
    locationKind: "artifact",
    locationId: conversationId,
  });
  if (!created.ok) {
    return created;
  }

  const ref = await createRecordingRefAttachment(userId, {
    recordingId: created.recording.id,
    conversationId,
  });
  if (!ref.ok) {
    return ref;
  }

  await attachRefToDrafts(userId, draftIds, ref.attachment.id);

  return {
    ok: true as const,
    recording: created.recording,
    attachment: ref.attachment,
  };
}

/** Message/scheduled joins block adoption; draft joins are swapped for the recording-ref. */
async function countHardAttachmentJoins(attachmentId: AttachmentId): Promise<number> {
  const [messages] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(messageAttachment)
    .where(eq(messageAttachment.attachmentId, attachmentId));
  const [scheduled] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(scheduledJobAttachment)
    .where(eq(scheduledJobAttachment.attachmentId, attachmentId));
  return (messages?.count ?? 0) + (scheduled?.count ?? 0);
}

async function detachAttachmentFromDrafts(attachmentId: AttachmentId): Promise<MessageDraftId[]> {
  const rows = await db
    .select({ draftId: messageDraftAttachment.draftId })
    .from(messageDraftAttachment)
    .where(eq(messageDraftAttachment.attachmentId, attachmentId));
  const draftIds = [...new Set(rows.map((row) => row.draftId))];
  if (draftIds.length > 0) {
    await db
      .delete(messageDraftAttachment)
      .where(eq(messageDraftAttachment.attachmentId, attachmentId));
  }
  return draftIds;
}

async function attachRefToDrafts(
  userId: UserId,
  draftIds: readonly MessageDraftId[],
  attachmentId: AttachmentId,
): Promise<void> {
  const refs = getPort("attachmentReferences");
  for (const draftId of draftIds) {
    const existing = await refs.load({ type: "draft", draftId });
    const attachmentIds = [...new Set([...existing.map((row) => row.id), attachmentId])];
    await refs.commit({
      op: "sync",
      anchor: { type: "draft", draftId },
      attachmentIds,
      actor: { userId },
    });
  }
}
