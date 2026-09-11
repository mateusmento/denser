import type {
  ArtifactId,
  ClientId,
  CommentParentKind,
  UserId,
} from "@denser/contracts";
import { and, asc, eq, gt, isNull, or } from "drizzle-orm";
import { db } from "../../db/client.js";
import { comment } from "../../db/schema/comment.js";
import type { CommentListOptions, CommentRepository, CommentRow } from "./types.js";

function toRow(row: typeof comment.$inferSelect): CommentRow {
  return {
    id: row.id,
    parentKind: row.parentKind as CommentParentKind,
    parentId: row.parentId,
    authorId: row.authorId,
    body: row.body,
    clientId: row.clientId,
    timeOffsetMs: row.timeOffsetMs ?? null,
    createdAt: row.createdAt,
    editedAt: row.editedAt,
    deletedAt: row.deletedAt,
  };
}

async function listByParent(
  parentKind: CommentParentKind,
  parentId: ArtifactId,
  opts: CommentListOptions,
): Promise<CommentRow[]> {
  const cursor = opts.cursor;
  const cursorWhere = cursor
    ? or(
        gt(comment.createdAt, cursor.createdAt),
        and(eq(comment.createdAt, cursor.createdAt), gt(comment.id, cursor.id)),
      )
    : undefined;

  const rows = await db
    .select()
    .from(comment)
    .where(
      and(
        eq(comment.parentKind, parentKind),
        eq(comment.parentId, parentId),
        isNull(comment.deletedAt),
        cursorWhere,
      ),
    )
    .orderBy(asc(comment.createdAt), asc(comment.id))
    .limit(opts.size);

  return rows.map(toRow);
}

async function insertComment(input: {
  parentKind: CommentParentKind;
  parentId: ArtifactId;
  authorId: UserId;
  body: unknown;
  clientId: ClientId;
  timeOffsetMs?: number | null;
}): Promise<CommentRow> {
  const [row] = await db
    .insert(comment)
    .values({
      parentKind: input.parentKind,
      parentId: input.parentId,
      authorId: input.authorId,
      body: input.body,
      clientId: input.clientId,
      timeOffsetMs: input.timeOffsetMs ?? null,
    })
    .returning();
  if (!row) throw new Error("comment insert returned no row");
  return toRow(row);
}

async function findByClientId(
  parentKind: CommentParentKind,
  parentId: ArtifactId,
  clientId: ClientId,
): Promise<CommentRow | null> {
  const [row] = await db
    .select()
    .from(comment)
    .where(
      and(
        eq(comment.parentKind, parentKind),
        eq(comment.parentId, parentId),
        eq(comment.clientId, clientId),
        isNull(comment.deletedAt),
      ),
    )
    .limit(1);
  return row ? toRow(row) : null;
}

export const commentRepository: CommentRepository = {
  listByParent,
  insertComment,
  findByClientId,
};
