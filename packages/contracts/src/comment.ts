import { z } from "zod";
import { ArtifactId, ClientId, CommentId, UserId } from "./ids.js";

export const CommentParentKind = z.enum(["recording"]);
export type CommentParentKind = z.infer<typeof CommentParentKind>;

export const CommentAuthorDto = z.object({
  id: UserId,
  name: z.string(),
  avatarUrl: z.string().nullable().optional(),
});
export type CommentAuthorDto = z.infer<typeof CommentAuthorDto>;

export const CommentDto = z.object({
  id: CommentId,
  parentKind: CommentParentKind,
  parentId: ArtifactId,
  authorId: UserId,
  author: CommentAuthorDto,
  body: z.unknown(),
  displayContent: z.string(),
  clientId: ClientId.nullable(),
  /** Milliseconds from media start when posted at playhead; null = untimed. */
  timeOffsetMs: z.number().int().nonnegative().nullable(),
  createdAt: z.string(),
  editedAt: z.string().nullable(),
  deletedAt: z.string().nullable(),
});
export type CommentDto = z.infer<typeof CommentDto>;

export const ListCommentsQuery = z.object({
  parentKind: CommentParentKind,
  parentId: ArtifactId,
  size: z.coerce.number().int().positive().optional(),
  cursor: z.string().optional(),
});
export type ListCommentsQuery = z.infer<typeof ListCommentsQuery>;

export const PostCommentInput = z.object({
  parentKind: CommentParentKind,
  parentId: ArtifactId,
  body: z.unknown(),
  clientId: ClientId,
  timeOffsetMs: z.number().int().nonnegative().optional(),
});
export type PostCommentInput = z.infer<typeof PostCommentInput>;

export const ListCommentsResponse = z.object({
  comments: z.array(CommentDto),
  nextCursor: z.string().nullable(),
});
export type ListCommentsResponse = z.infer<typeof ListCommentsResponse>;

export const PostCommentResponse = z.object({
  comment: CommentDto,
});
export type PostCommentResponse = z.infer<typeof PostCommentResponse>;
