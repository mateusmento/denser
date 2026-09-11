import type { UserId } from "@denser/contracts";
import { GenerateNotesInput } from "@denser/contracts";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { generateNotes } from "./service.js";

type Variables = {
  user: { id: string; name: string; email: string };
};

export const notesRoutes = new Hono<{ Variables: Variables }>().post(
  "/notes/generate",
  zValidator("json", GenerateNotesInput),
  async (c) => {
    const userId = c.get("user").id as UserId;
    const result = await generateNotes(userId, c.req.valid("json"));
    if (!result.ok) {
      if (result.reason === "transcription_not_ready") {
        return c.json({ error: "Transcription is not ready" }, 409);
      }
      if (result.reason === "invalid_location") {
        return c.json({ error: "Invalid location" }, 400);
      }
      return c.json({ error: "Not found" }, 404);
    }
    return c.json(
      { notesArtifactId: result.notesArtifactId, status: result.status },
      202,
    );
  },
);
