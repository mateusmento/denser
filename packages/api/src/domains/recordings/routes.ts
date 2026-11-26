import type { ArtifactId, TranscriptionId, UserId } from "@denser/contracts";
import {
  CreateConversationRecordingInput,
  CreateDocumentRecordingInput,
  CreateRecordingInput,
  RequestRecordingTranscriptionInput,
} from "@denser/contracts";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { createConversationRecording } from "./conversation-recording.js";
import { createDocumentRecording } from "./document-recording.js";
import { getRecordingNotes } from "../notes/service.js";
import {
  createRecording,
  deleteRecording,
  getRecording,
  getRecordingTranscription,
  getTranscriptionById,
  requestRecordingTranscription,
} from "./service.js";

type Variables = {
  user: { id: string; name: string; email: string };
};

export const recordingRoutes = new Hono<{ Variables: Variables }>()
  .post("/recordings", zValidator("json", CreateRecordingInput), async (c) => {
    const userId = c.get("user").id as UserId;
    const result = await createRecording(userId, c.req.valid("json"));

    if (!result.ok) {
      if (result.reason === "invalid_location") {
        return c.json({ error: "Invalid location" }, 400);
      }
      if (result.reason === "attachment_in_use") {
        return c.json({ error: "Attachment is still linked to a message or draft" }, 409);
      }
      return c.json({ error: "Not found" }, 404);
    }

    return c.json({ recording: result.recording }, 201);
  })
  .post(
    "/conversations/:conversationId/recordings",
    zValidator("json", CreateConversationRecordingInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const conversationId = c.req.param("conversationId") as ArtifactId;
      const result = await createConversationRecording(userId, conversationId, c.req.valid("json"));
      if (!result.ok) {
        if (result.reason === "invalid_location") {
          return c.json({ error: "Invalid location" }, 400);
        }
        if (result.reason === "attachment_in_use") {
          return c.json({ error: "Attachment is still linked to a message or draft" }, 409);
        }
        return c.json({ error: "Not found" }, 404);
      }
      return c.json({ recording: result.recording, attachment: result.attachment }, 201);
    },
  )
  .post(
    "/documents/:documentId/recordings",
    zValidator("json", CreateDocumentRecordingInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const documentId = c.req.param("documentId") as ArtifactId;
      const result = await createDocumentRecording(userId, documentId, c.req.valid("json"));
      if (!result.ok) {
        if (result.reason === "invalid_location") {
          return c.json({ error: "Invalid location" }, 400);
        }
        if (result.reason === "attachment_in_use") {
          return c.json({ error: "Attachment is still linked to a message or draft" }, 409);
        }
        return c.json({ error: "Not found" }, 404);
      }
      return c.json({ recording: result.recording }, 201);
    },
  )
  .get("/recordings/:artifactId", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await getRecording(userId, artifactId);
    if (!result.ok) {
      return c.json({ error: "Recording not found" }, 404);
    }
    return c.json({ recording: result.recording });
  })
  .get("/recordings/:artifactId/transcription", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await getRecordingTranscription(userId, artifactId);
    if (!result.ok) {
      return c.json({ error: "Recording not found" }, 404);
    }
    return c.json({ transcription: result.transcription });
  })
  .get("/transcriptions/:transcriptionId", async (c) => {
    const userId = c.get("user").id as UserId;
    const transcriptionId = c.req.param("transcriptionId") as TranscriptionId;
    const result = await getTranscriptionById(userId, transcriptionId);
    if (!result.ok) {
      return c.json({ error: "Transcription not found" }, 404);
    }
    return c.json({ transcription: result.transcription });
  })
  .post(
    "/recordings/:artifactId/transcription",
    zValidator("json", RequestRecordingTranscriptionInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const artifactId = c.req.param("artifactId") as ArtifactId;
      const result = await requestRecordingTranscription(userId, artifactId, c.req.valid("json"));
      if (!result.ok) {
        return c.json({ error: "Recording not found" }, 404);
      }
      return c.json({ transcription: result.transcription });
    },
  )
  .get("/recordings/:artifactId/notes", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await getRecordingNotes(userId, artifactId);
    if (!result.ok) {
      return c.json({ error: "Recording not found" }, 404);
    }
    return c.json({ notes: result.notes });
  })
  .delete("/recordings/:artifactId", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await deleteRecording(userId, artifactId);
    if (!result.ok && result.reason === "forbidden") {
      return c.json({ error: "Forbidden" }, 403);
    }
    if (!result.ok) {
      return c.json({ error: "Recording not found" }, 404);
    }
    return c.body(null, 204);
  });
