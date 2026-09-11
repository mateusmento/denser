import type {
  ArtifactId,
  ClientId,
  CommentDto,
  CommentId,
  CommentParentKind,
  UserId,
} from "@denser/contracts";

export type CommentRow = {
  id: CommentId;
  parentKind: CommentParentKind;
  parentId: ArtifactId;
  authorId: UserId;
  body: unknown;
  clientId: ClientId | null;
  timeOffsetMs: number | null;
  createdAt: Date;
  editedAt: Date | null;
  deletedAt: Date | null;
};

export type CommentListOptions = {
  size: number;
  cursor?: { createdAt: Date; id: CommentId };
};

export type CommentRepository = {
  listByParent(
    parentKind: CommentParentKind,
    parentId: ArtifactId,
    opts: CommentListOptions,
  ): Promise<CommentRow[]>;
  insertComment(input: {
    parentKind: CommentParentKind;
    parentId: ArtifactId;
    authorId: UserId;
    body: unknown;
    clientId: ClientId;
    timeOffsetMs?: number | null;
  }): Promise<CommentRow>;
  findByClientId(
    parentKind: CommentParentKind,
    parentId: ArtifactId,
    clientId: ClientId,
  ): Promise<CommentRow | null>;
};

export type { CommentDto };
