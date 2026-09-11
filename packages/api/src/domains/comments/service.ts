import type {
  ArtifactId,
  CommentAuthorDto,
  CommentDto,
  CommentParentKind,
  ListCommentsQuery,
  PostCommentInput,
  UserId,
} from "@denser/contracts";
import { decodeCommentCursor, encodeCommentCursor } from "./cursor.js";
import { toCommentDto } from "./mapper.js";
import type { CommentRepository, CommentRow } from "./types.js";

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

export type CommentAccess = (
  userId: UserId,
  parentKind: CommentParentKind,
  parentId: ArtifactId,
) => Promise<boolean>;

export type CommentAuthorLoader = (
  userIds: readonly UserId[],
) => Promise<Map<UserId, CommentAuthorDto>>;

export type ListCommentsResult =
  | { ok: true; comments: CommentDto[]; nextCursor: string | null }
  | { ok: false; reason: "not_found" | "invalid_cursor" };

export type PostCommentResult =
  | { ok: true; comment: CommentDto }
  | { ok: false; reason: "not_found" | "invalid_comment" };

export type CommentServiceDeps = {
  repo: CommentRepository;
  access: CommentAccess;
  loadAuthors: CommentAuthorLoader;
};

export type CommentService = {
  listComments(userId: UserId, query: ListCommentsQuery): Promise<ListCommentsResult>;
  postComment(userId: UserId, input: PostCommentInput): Promise<PostCommentResult>;
};

export function createCommentService(deps: CommentServiceDeps): CommentService {
  const { repo, access, loadAuthors } = deps;

  async function mapRows(rows: CommentRow[]): Promise<CommentDto[]> {
    const authors = await loadAuthors(rows.map((row) => row.authorId));
    return rows.map((row) => {
      const display = authors.get(row.authorId);
      return toCommentDto(row, {
        id: row.authorId,
        name: display?.name ?? "Unknown",
        ...(display?.avatarUrl != null ? { avatarUrl: display.avatarUrl } : {}),
      });
    });
  }

  async function listComments(
    userId: UserId,
    query: ListCommentsQuery,
  ): Promise<ListCommentsResult> {
    if (!(await access(userId, query.parentKind, query.parentId))) {
      return { ok: false, reason: "not_found" };
    }

    let cursor: { createdAt: Date; id: CommentRow["id"] } | undefined;
    if (query.cursor) {
      const decoded = decodeCommentCursor(query.cursor);
      if (!decoded) return { ok: false, reason: "invalid_cursor" };
      cursor = decoded;
    }

    const size = Math.min(query.size ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
    const rows = await repo.listByParent(query.parentKind, query.parentId, {
      size: size + 1,
      ...(cursor ? { cursor } : {}),
    });
    const page = rows.slice(0, size);
    const comments = await mapRows(page);
    const nextCursor =
      rows.length > size && page.length > 0
        ? encodeCommentCursor(page[page.length - 1]!)
        : null;
    return { ok: true, comments, nextCursor };
  }

  async function postComment(
    userId: UserId,
    input: PostCommentInput,
  ): Promise<PostCommentResult> {
    if (!(await access(userId, input.parentKind, input.parentId))) {
      return { ok: false, reason: "not_found" };
    }
    if (isEmptyBody(input.body)) {
      return { ok: false, reason: "invalid_comment" };
    }

    const existing = await repo.findByClientId(
      input.parentKind,
      input.parentId,
      input.clientId,
    );
    if (existing) {
      const [dto] = await mapRows([existing]);
      return { ok: true, comment: dto! };
    }

    const row = await repo.insertComment({
      parentKind: input.parentKind,
      parentId: input.parentId,
      authorId: userId,
      body: input.body,
      clientId: input.clientId,
      timeOffsetMs: input.timeOffsetMs ?? null,
    });
    const [dto] = await mapRows([row]);
    return { ok: true, comment: dto! };
  }

  return { listComments, postComment };
}

function isEmptyBody(body: unknown): boolean {
  if (body === undefined || body === null) return true;
  if (typeof body !== "object") return true;
  const record = body as Record<string, unknown>;
  const content = record.content;
  if (!Array.isArray(content) || content.length === 0) return true;
  return content.every((node) => isEmptyNode(node));
}

function isEmptyNode(node: unknown): boolean {
  if (typeof node !== "object" || node === null) return true;
  const record = node as Record<string, unknown>;
  if (record.type === "text") {
    const text = record.text;
    return typeof text !== "string" || text.trim().length === 0;
  }
  const content = record.content;
  if (Array.isArray(content)) {
    return content.every((child) => isEmptyNode(child));
  }
  return true;
}
