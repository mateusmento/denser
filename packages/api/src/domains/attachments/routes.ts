import type { ArtifactId, AttachmentId, MessageId, SpaceId, UserId } from "@denser/contracts";
import {
  CreateRecordingRefAttachmentInput,
  ListDraftAttachmentsQuery,
  StartConversationUploadInput,
  StartSpaceUploadInput,
  UploadPartQuery,
} from "@denser/contracts";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  abortConversationUpload,
  completeConversationUpload,
  listDraftAttachments,
  startConversationUpload,
  uploadConversationPart,
} from "./upload-service.js";
import {
  abortSpaceUpload,
  completeSpaceUpload,
  startSpaceUpload,
  uploadSpacePart,
} from "./space-upload-service.js";
import {
  listDeliveredAttachments,
  releaseDeliveredAttachment,
} from "./delivered-service.js";
import { readAttachmentContent } from "./content-service.js";
import { createRecordingRefAttachment } from "./recording-ref.js";

type Variables = {
  user: { id: string; name: string; email: string };
};

function parseThreadId(value: string | undefined): MessageId | null {
  return (value as MessageId | undefined) ?? null;
}

export const attachmentRoutes = new Hono<{ Variables: Variables }>()
  .post(
    "/attachments/recording-refs",
    zValidator("json", CreateRecordingRefAttachmentInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const result = await createRecordingRefAttachment(userId, c.req.valid("json"));
      if (!result.ok) {
        if (result.reason === "invalid_location") {
          return c.json({ error: "Invalid location" }, 400);
        }
        return c.json({ error: "Not found" }, 404);
      }
      return c.json({ attachment: result.attachment }, 201);
    },
  )
  .post(
    "/spaces/:spaceId/attachments",
    zValidator("json", StartSpaceUploadInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const spaceId = c.req.param("spaceId") as SpaceId;
      const result = await startSpaceUpload(userId, spaceId, c.req.valid("json"));
      if (!result.ok) {
        if (result.reason === "upload_unavailable") {
          return c.json({ error: "Upload storage is not configured" }, 503);
        }
        return c.json({ error: "Space not found" }, 404);
      }
      return c.json(
        { attachmentId: result.attachmentId, uploadId: result.uploadId },
        201,
      );
    },
  )
  .put(
    "/spaces/:spaceId/attachments/:uploadId",
    zValidator("query", UploadPartQuery),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const spaceId = c.req.param("spaceId") as SpaceId;
      const uploadId = c.req.param("uploadId");
      const { part } = c.req.valid("query");
      const data = new Uint8Array(await c.req.arrayBuffer());
      const result = await uploadSpacePart(userId, spaceId, uploadId, part, data);
      if (!result.ok) {
        if (result.reason === "invalid_part") {
          return c.json({ error: "Invalid part number" }, 400);
        }
        return c.json({ error: "Upload session not found" }, 404);
      }
      return c.body(null, 204);
    },
  )
  .post("/spaces/:spaceId/attachments/:uploadId/complete", async (c) => {
    const userId = c.get("user").id as UserId;
    const spaceId = c.req.param("spaceId") as SpaceId;
    const uploadId = c.req.param("uploadId");
    const result = await completeSpaceUpload(userId, spaceId, uploadId);
    if (!result.ok) {
      return c.json({ error: "Upload session not found" }, 404);
    }
    return c.json({ attachment: result.attachment });
  })
  .delete("/spaces/:spaceId/attachments/:uploadId", async (c) => {
    const userId = c.get("user").id as UserId;
    const spaceId = c.req.param("spaceId") as SpaceId;
    const uploadId = c.req.param("uploadId");
    const result = await abortSpaceUpload(userId, spaceId, uploadId);
    if (!result.ok) {
      return c.json({ error: "Upload session not found" }, 404);
    }
    return c.body(null, 204);
  })
  .post(
    "/conversations/:conversationId/attachments",
    zValidator("json", StartConversationUploadInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const conversationId = c.req.param("conversationId") as ArtifactId;
      const result = await startConversationUpload(userId, conversationId, c.req.valid("json"));

      if (!result.ok) {
        if (result.reason === "upload_unavailable") {
          return c.json({ error: "Upload storage is not configured" }, 503);
        }
        return c.json({ error: "Conversation not found" }, 404);
      }

      return c.json(
        {
          attachmentId: result.attachmentId,
          uploadId: result.uploadId,
          draftId: result.draftId,
        },
        201,
      );
    },
  )
  .get(
    "/conversations/:conversationId/attachments",
    zValidator("query", ListDraftAttachmentsQuery),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const conversationId = c.req.param("conversationId") as ArtifactId;
      const threadId = c.req.valid("query").threadId ?? null;
      const result = await listDraftAttachments(userId, conversationId, threadId);

      if (!result.ok) {
        return c.json({ error: "Conversation not found" }, 404);
      }

      return c.json({ attachments: result.attachments });
    },
  )
  .put(
    "/conversations/:conversationId/attachments/:uploadId",
    zValidator("query", UploadPartQuery),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const conversationId = c.req.param("conversationId") as ArtifactId;
      const uploadId = c.req.param("uploadId");
      const { part } = c.req.valid("query");
      const data = new Uint8Array(await c.req.arrayBuffer());

      const result = await uploadConversationPart(
        userId,
        conversationId,
        uploadId,
        part,
        data,
      );

      if (!result.ok) {
        if (result.reason === "invalid_part") {
          return c.json({ error: "Invalid part number" }, 400);
        }
        return c.json({ error: "Upload session not found" }, 404);
      }

      return c.body(null, 204);
    },
  )
  .post("/conversations/:conversationId/attachments/:uploadId/complete", async (c) => {
    const userId = c.get("user").id as UserId;
    const conversationId = c.req.param("conversationId") as ArtifactId;
    const uploadId = c.req.param("uploadId");
    const result = await completeConversationUpload(userId, conversationId, uploadId);

    if (!result.ok) {
      return c.json({ error: "Upload session not found" }, 404);
    }

    return c.json({ attachment: result.attachment });
  })
  .delete("/conversations/:conversationId/attachments/:uploadId", async (c) => {
    const userId = c.get("user").id as UserId;
    const conversationId = c.req.param("conversationId") as ArtifactId;
    const uploadId = c.req.param("uploadId");
    const result = await abortConversationUpload(userId, conversationId, uploadId);

    if (!result.ok) {
      return c.json({ error: "Upload session not found" }, 404);
    }

    return c.body(null, 204);
  })
  .get("/conversations/:conversationId/delivered-attachments", async (c) => {
    const userId = c.get("user").id as UserId;
    const conversationId = c.req.param("conversationId") as ArtifactId;
    const result = await listDeliveredAttachments(userId, conversationId);

    if (!result.ok) {
      return c.json({ error: "Conversation not found" }, 404);
    }

    return c.json({ attachments: result.attachments });
  })
  .delete("/conversations/:conversationId/delivered-attachments/:attachmentId", async (c) => {
    const userId = c.get("user").id as UserId;
    const conversationId = c.req.param("conversationId") as ArtifactId;
    const attachmentId = c.req.param("attachmentId") as AttachmentId;
    const result = await releaseDeliveredAttachment(userId, conversationId, attachmentId);

    if (!result.ok) {
      return c.json({ error: "Attachment not found" }, 404);
    }

    return c.body(null, 204);
  })
  .get("/attachments/:attachmentId/content", async (c) => {
    const userId = c.get("user").id as UserId;
    const attachmentId = c.req.param("attachmentId") as AttachmentId;
    const result = await readAttachmentContent(userId, attachmentId);

    if (!result.ok) {
      if (result.reason === "unavailable") {
        return c.json({ error: "Attachment storage is not configured" }, 503);
      }
      return c.json({ error: "Attachment not found" }, 404);
    }

    c.header("Content-Type", result.mimeType);
    c.header("Content-Disposition", `inline; filename="${result.filename}"`);
    // Hono's body type requires Uint8Array<ArrayBuffer>; slice() returns a fresh copy backed by one.
    return c.body(result.bytes.slice());
  });
