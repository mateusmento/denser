import { Hono } from "hono";
import { attachmentRoutes } from "../domains/attachments/routes.js";
import { artifactRoutes } from "../domains/artifacts/routes.js";
import { conversationRoutes } from "../domains/conversations/routes.js";
import { documentRoutes } from "../domains/documents/routes.js";
import { draftRoutes } from "../domains/drafts/routes.js";
import { homeRoutes } from "../domains/home/routes.js";
import { messageRoutes } from "../domains/messages/routes.js";
import { readStateRoutes } from "../domains/read-state/routes.js";
import { pollRoutes } from "../domains/polls/routes.js";
import { reactionRoutes } from "../domains/reactions/routes.js";
import { recordingRoutes } from "../domains/recordings/routes.js";
import { meetingRoutes } from "../domains/meetings/routes.js";
import { notesRoutes } from "../domains/notes/routes.js";
import { commentRoutes } from "../domains/comments/routes.js";
import { scheduledMessageRoutes } from "../domains/scheduled-messages/routes.js";
import { spaceRoutes, spaceSprintRoutes } from "../domains/spaces/routes.js";
import { outboxRoutes } from "../domains/outbox/routes.js";
import { sidebarPinRoutes } from "../domains/sidebar-pins/routes.js";
import { documentTypeRoutes } from "../domains/workflows/routes.js";

type Variables = {
  user: { id: string; name: string; email: string };
};

export const apiRoutes = new Hono<{ Variables: Variables }>()
  .route("/", homeRoutes)
  .route("/", spaceRoutes)
  .route("/", spaceSprintRoutes)
  .route("/", documentRoutes)
  .route("/", conversationRoutes)
  .route("/", recordingRoutes)
  .route("/", meetingRoutes)
  .route("/", notesRoutes)
  .route("/", commentRoutes)
  .route("/", artifactRoutes)
  .route("/", messageRoutes)
  .route("/", draftRoutes)
  .route("/", readStateRoutes)
  .route("/", pollRoutes)
  .route("/", reactionRoutes)
  .route("/", scheduledMessageRoutes)
  .route("/", outboxRoutes)
  .route("/", sidebarPinRoutes)
  .route("/", attachmentRoutes)
  .route("/", documentTypeRoutes);
