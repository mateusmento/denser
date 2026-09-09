import type { ArtifactId, UserId } from "@denser/contracts";
import { RefileArtifactInput } from "@denser/contracts";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  publishArtifact,
  unpublishArtifact,
} from "../public-facing/service.js";
import { refileArtifact } from "./refile.js";

type Variables = {
  user: { id: string; name: string; email: string };
};

export const artifactRoutes = new Hono<{ Variables: Variables }>()
  .post(
    "/artifacts/:artifactId/refile",
    zValidator("json", RefileArtifactInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const artifactId = c.req.param("artifactId") as ArtifactId;
      const result = await refileArtifact(userId, artifactId, c.req.valid("json"));

      if (!result.ok && result.reason === "conflict") {
        return c.json({ error: "conflict" as const, artifact: result.artifact }, 409);
      }

      if (!result.ok && result.reason === "invalid_location") {
        return c.json({ error: "Invalid location" }, 400);
      }

      if (!result.ok && result.reason === "invalid_location_cycle") {
        return c.json({ error: "Invalid location cycle" }, 400);
      }

      if (!result.ok) {
        return c.json({ error: "Artifact not found" }, 404);
      }

      return c.json({ artifact: result.artifact });
    },
  )
  .post("/artifacts/:artifactId/publish", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await publishArtifact(userId, artifactId);

    if (!result.ok && result.reason === "invalid_location") {
      return c.json({ error: "Invalid location" }, 400);
    }
    if (!result.ok && result.reason === "forbidden") {
      return c.json({ error: "Forbidden" }, 403);
    }
    if (!result.ok) {
      return c.json({ error: "Artifact not found" }, 404);
    }
    return c.json({ artifact: result.artifact });
  })
  .post("/artifacts/:artifactId/unpublish", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await unpublishArtifact(userId, artifactId);

    if (!result.ok && result.reason === "forbidden") {
      return c.json({ error: "Forbidden" }, 403);
    }
    if (!result.ok) {
      return c.json({ error: "Artifact not found" }, 404);
    }
    return c.json({ artifact: result.artifact });
  });
