import type {
  ArtifactId,
  ClientId,
  CommentId,
  CommentParentKind,
  UserId,
} from "@denser/contracts";
import type { CommentListOptions, CommentRepository, CommentRow } from "./types.js";

export function createInMemoryCommentRepository() {
  const rows: CommentRow[] = [];

  const repo: CommentRepository = {
    async listByParent(parentKind, parentId, opts: CommentListOptions) {
      const filtered = rows
        .filter(
          (row) =>
            row.parentKind === parentKind &&
            row.parentId === parentId &&
            row.deletedAt == null,
        )
        .sort((a, b) => {
          const byTime = a.createdAt.getTime() - b.createdAt.getTime();
          if (byTime !== 0) return byTime;
          return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
        });

      const after = opts.cursor
        ? filtered.filter((row) => {
            if (row.createdAt.getTime() > opts.cursor!.createdAt.getTime()) return true;
            return (
              row.createdAt.getTime() === opts.cursor!.createdAt.getTime() &&
              row.id > opts.cursor!.id
            );
          })
        : filtered;

      return after.slice(0, opts.size);
    },

    async insertComment(input) {
      const row: CommentRow = {
        id: crypto.randomUUID() as CommentId,
        parentKind: input.parentKind,
        parentId: input.parentId,
        authorId: input.authorId,
        body: input.body,
        clientId: input.clientId,
        timeOffsetMs: input.timeOffsetMs ?? null,
        createdAt: new Date(),
        editedAt: null,
        deletedAt: null,
      };
      rows.push(row);
      return row;
    },

    async findByClientId(parentKind, parentId, clientId) {
      return (
        rows.find(
          (row) =>
            row.parentKind === parentKind &&
            row.parentId === parentId &&
            row.clientId === clientId &&
            row.deletedAt == null,
        ) ?? null
      );
    },
  };

  return {
    repo,
    rows,
    seed(row: CommentRow) {
      rows.push(row);
    },
  };
}

export type { ArtifactId, ClientId, CommentParentKind, UserId };
