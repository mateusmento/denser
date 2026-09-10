import type { CommentId } from "@denser/contracts";

export function encodeCommentCursor(row: {
  createdAt: Date;
  id: CommentId;
}): string {
  return Buffer.from(
    JSON.stringify({ createdAt: row.createdAt.toISOString(), id: row.id }),
    "utf8",
  ).toString("base64url");
}

export function decodeCommentCursor(
  cursor: string,
): { createdAt: Date; id: CommentId } | null {
  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")) as {
      createdAt?: string;
      id?: string;
    };
    if (!parsed.createdAt || !parsed.id) return null;
    const createdAt = new Date(parsed.createdAt);
    if (Number.isNaN(createdAt.getTime())) return null;
    return { createdAt, id: parsed.id as CommentId };
  } catch {
    return null;
  }
}
