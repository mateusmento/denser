import { z } from "zod";
import { RecordingView } from "./domain.js";
import {
  ArtifactId,
  AttachmentId,
  MessageDraftId,
  MessageId,
  ScheduledJobId,
  SpaceId,
  UserId,
} from "./ids.js";

export const AttachmentIdSchema = AttachmentId;
export type { AttachmentId };

/** Blob-owning upload vs pointer at a Recording artifact (no blob reclaim). */
export const AttachmentKind = z.enum(["blob", "recording_ref"]);
export type AttachmentKind = z.infer<typeof AttachmentKind>;

export const Actor = z.object({
  userId: UserId,
  trustedDelivery: z.boolean().optional(),
});
export type Actor = z.infer<typeof Actor>;

export const AttachmentDto = z.object({
  id: AttachmentId,
  kind: AttachmentKind.default("blob"),
  rootSpaceId: SpaceId,
  conversationId: ArtifactId.nullable().optional(),
  /** Set when `kind=recording_ref`; the Recording that owns the media blob. */
  recordingId: ArtifactId.nullable().optional(),
  /** Present for recording-refs — enough for message tiles without a second fetch. */
  recording: z
    .object({
      id: ArtifactId,
      title: z.string(),
      mimeType: z.string(),
      originalFilename: z.string(),
      byteSize: z.number().int().nonnegative(),
      url: z.string(),
      thumbnailUrl: z.string().nullable(),
      version: z.number().int().positive(),
      locationKind: z.enum(["space", "artifact"]).nullable(),
      /** Collapsed total of artifact-level reactions on the Recording. */
      reactionCount: z.number().int().nonnegative().optional(),
    })
    .optional(),
  uploadedBy: UserId,
  mimeType: z.string(),
  originalFilename: z.string(),
  byteSize: z.number().int().nonnegative(),
  url: z.string(),
  createdAt: z.string(),
});
export type AttachmentDto = z.infer<typeof AttachmentDto>;

export const CreateRecordingRefAttachmentInput = z.object({
  recordingId: ArtifactId,
  /** Conversation listing hint (composer / Files). */
  conversationId: ArtifactId.optional(),
});
export type CreateRecordingRefAttachmentInput = z.infer<typeof CreateRecordingRefAttachmentInput>;

export const CreateRecordingRefAttachmentResponse = z.object({
  attachment: AttachmentDto,
});
export type CreateRecordingRefAttachmentResponse = z.infer<
  typeof CreateRecordingRefAttachmentResponse
>;

/** Composer: adopt upload → Recording @ conversation → recording-ref on draft. */
export const CreateConversationRecordingInput = z.object({
  attachmentId: AttachmentId,
  title: z.string().trim().max(200).optional(),
});
export type CreateConversationRecordingInput = z.infer<typeof CreateConversationRecordingInput>;

export const CreateConversationRecordingResponse = z.object({
  recording: RecordingView,
  attachment: AttachmentDto,
});
export type CreateConversationRecordingResponse = z.infer<
  typeof CreateConversationRecordingResponse
>;

/** Document insert: adopt upload → Recording @ document (body embed association). */
export const CreateDocumentRecordingInput = z.object({
  attachmentId: AttachmentId,
  title: z.string().trim().max(200).optional(),
});
export type CreateDocumentRecordingInput = z.infer<typeof CreateDocumentRecordingInput>;

export const CreateDocumentRecordingResponse = z.object({
  recording: RecordingView,
});
export type CreateDocumentRecordingResponse = z.infer<typeof CreateDocumentRecordingResponse>;

export const AttachmentAnchor = z.discriminatedUnion("type", [
  z.object({ type: z.literal("draft"), draftId: MessageDraftId }),
  z.object({ type: z.literal("scheduled"), scheduledJobId: ScheduledJobId }),
  z.object({ type: z.literal("message"), messageId: MessageId }),
]);
export type AttachmentAnchor = z.infer<typeof AttachmentAnchor>;

export type BlobStore = {
  createUpload(input: {
    rootSpaceId: SpaceId;
    uploadedBy: UserId;
    filename: string;
    mimeType: string;
    byteSize: number;
    conversationId?: ArtifactId | null;
  }): Promise<{ attachmentId: AttachmentId; upload: { uploadId: string } }>;
  uploadPart?(input: { uploadId: string; part?: number; data: Uint8Array }): Promise<void>;
  abortUpload(uploadId: string): Promise<void>;
  completeUpload(uploadId: string): Promise<{ storageKey: string }>;
  getUrl(storageKey: string): Promise<string>;
  readObject?(storageKey: string): Promise<Uint8Array>;
  /** Server-side put (thumbs, derived objects). Optional on older adapters. */
  putObject?(storageKey: string, body: Uint8Array, contentType: string): Promise<void>;
  deleteObject(storageKey: string): Promise<void>;
};

export type AttachmentReferences = {
  commit(
    input:
      | { op: "sync"; anchor: AttachmentAnchor; attachmentIds: AttachmentId[]; actor: Actor }
      | { op: "release"; anchor: AttachmentAnchor; actor: Actor }
      | { op: "releaseAttachment"; attachmentId: AttachmentId; actor: Actor }
      | { op: "reclaim"; graceBefore: Date },
  ): Promise<void>;
  load(anchor: AttachmentAnchor): Promise<AttachmentDto[]>;
  listDeliveredForConversation(conversationId: ArtifactId): Promise<AttachmentDto[]>;
};
