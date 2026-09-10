import { z } from "zod";
import { ArtifactId, AttachmentId, MessageDraftId, MessageId } from "./ids.js";
import { AttachmentDto } from "./attachment.js";

export const StartConversationUploadInput = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  byteSize: z.number().int().positive(),
  threadId: MessageId.nullable().optional(),
});
export type StartConversationUploadInput = z.infer<typeof StartConversationUploadInput>;

export const StartConversationUploadResponse = z.object({
  attachmentId: AttachmentId,
  uploadId: z.string(),
  draftId: MessageDraftId,
});
export type StartConversationUploadResponse = z.infer<typeof StartConversationUploadResponse>;

export const UploadPartQuery = z.object({
  part: z.coerce.number().int().positive(),
});
export type UploadPartQuery = z.infer<typeof UploadPartQuery>;

export const CompleteConversationUploadResponse = z.object({
  attachment: AttachmentDto,
});
export type CompleteConversationUploadResponse = z.infer<typeof CompleteConversationUploadResponse>;

/** Space-filed orphan upload (Recording birth — no draft join). */
export const StartSpaceUploadInput = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  byteSize: z.number().int().positive(),
});
export type StartSpaceUploadInput = z.infer<typeof StartSpaceUploadInput>;

export const StartSpaceUploadResponse = z.object({
  attachmentId: AttachmentId,
  uploadId: z.string(),
});
export type StartSpaceUploadResponse = z.infer<typeof StartSpaceUploadResponse>;

export const CompleteSpaceUploadResponse = z.object({
  attachment: AttachmentDto,
});
export type CompleteSpaceUploadResponse = z.infer<typeof CompleteSpaceUploadResponse>;

export const ListDraftAttachmentsQuery = z.object({
  threadId: MessageId.nullable().optional(),
});
export type ListDraftAttachmentsQuery = z.infer<typeof ListDraftAttachmentsQuery>;

export const ListDeliveredAttachmentsResponse = z.object({
  attachments: z.array(AttachmentDto),
});
export type ListDeliveredAttachmentsResponse = z.infer<typeof ListDeliveredAttachmentsResponse>;
