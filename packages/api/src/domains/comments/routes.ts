import type { ArtifactId, CommentParentKind, UserId } from "@denser/contracts";
import { ListCommentsQuery, PostCommentInput } from "@denser/contracts";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { loadAuthorDisplay } from "../messages/author-display.js";
import { requireArtifactAccess } from "../tenancy/access.js";
import { commentRepository } from "./repository.js";
import { createCommentService } from "./service.js";

type Variables = {
  user: { id: string; name: string; email: string };
};

async function defaultAccess(
  userId: UserId,
  parentKind: CommentParentKind,
  parentId: ArtifactId,
): Promise<boolean> {
  // Session middleware already rejects anonymous (401). Openers include members
  // and authenticated viewers of publicFacing recordings (Q8 / P4).
  if (parentKind !== "recording") return false;
  const artifact = await requireArtifactAccess(userId, parentId);
  return artifact != null && artifact.kind === "recording";
}

const commentService = createCommentService({
  repo: commentRepository,
  access: defaultAccess,
  loadAuthors: async (userIds) => {
    const map = await loadAuthorDisplay(userIds);
    return new Map(
      [...map.entries()].map(([id, display]) => [
        id,
        {
          id,
          name: display.name,
          ...(display.avatarUrl != null ? { avatarUrl: display.avatarUrl } : {}),
        },
      ]),
    );
  },
});

export const commentRoutes = new Hono<{ Variables: Variables }>()
  .get("/comments", zValidator("query", ListCommentsQuery), async (c) => {
    const userId = c.get("user").id as UserId;
    const result = await commentService.listComments(userId, c.req.valid("query"));
    if (!result.ok) {
      if (result.reason === "invalid_cursor") {
        return c.json({ error: "Invalid cursor" }, 400);
      }
      return c.json({ error: "Not found" }, 404);
    }
    return c.json({ comments: result.comments, nextCursor: result.nextCursor });
  })
  .post("/comments", zValidator("json", PostCommentInput), async (c) => {
    const userId = c.get("user").id as UserId;
    const result = await commentService.postComment(userId, c.req.valid("json"));
    if (!result.ok) {
      if (result.reason === "invalid_comment") {
        return c.json({ error: "Comment body is required" }, 400);
      }
      return c.json({ error: "Not found" }, 404);
    }
    return c.json({ comment: result.comment }, 201);
  });

export { commentService };
