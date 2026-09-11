import type { CommentAuthorDto, CommentDto } from "@denser/contracts";
import { textContent } from "../messages/quoted-preview.js";
import type { CommentRow } from "./types.js";

export function toCommentDto(row: CommentRow, author: CommentAuthorDto): CommentDto {
  return {
    id: row.id,
    parentKind: row.parentKind,
    parentId: row.parentId,
    authorId: row.authorId,
    author,
    body: row.body,
    displayContent: textContent(row.body),
    clientId: row.clientId,
    timeOffsetMs: row.timeOffsetMs,
    createdAt: row.createdAt.toISOString(),
    editedAt: row.editedAt ? row.editedAt.toISOString() : null,
    deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
  };
}
