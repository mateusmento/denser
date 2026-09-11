import type { ArtifactId, MeetingAttendeeId, MeetingId, UserId } from "@denser/contracts";
import {
  CreateMeetingRoomInput,
  PatchMeetingRoomInput,
  StartMeetingInput,
} from "@denser/contracts";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  admitAttendee,
  createMeetingRoom,
  endMeeting,
  getMeeting,
  getMeetingJoinCredentials,
  getMeetingRoom,
  joinMeeting,
  leaveMeeting,
  listMeetingAttendees,
  listMeetings,
  patchMeetingRoom,
  rejectAttendee,
  startMeeting,
} from "./service.js";

type Variables = {
  user: { id: string; name: string; email: string };
};

export const meetingRoutes = new Hono<{ Variables: Variables }>()
  .post("/meeting-rooms", zValidator("json", CreateMeetingRoomInput), async (c) => {
    const userId = c.get("user").id as UserId;
    const result = await createMeetingRoom(userId, c.req.valid("json"));
    if (!result.ok) {
      if (result.reason === "invalid_location") {
        return c.json({ error: "Invalid location" }, 400);
      }
      return c.json({ error: "Not found" }, 404);
    }
    return c.json({ meetingRoom: result.meetingRoom }, 201);
  })
  .get("/meeting-rooms/:artifactId", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await getMeetingRoom(userId, artifactId);
    if (!result.ok) return c.json({ error: "Meeting room not found" }, 404);
    return c.json({ meetingRoom: result.meetingRoom });
  })
  .patch(
    "/meeting-rooms/:artifactId",
    zValidator("json", PatchMeetingRoomInput),
    async (c) => {
      const userId = c.get("user").id as UserId;
      const artifactId = c.req.param("artifactId") as ArtifactId;
      const result = await patchMeetingRoom(userId, artifactId, c.req.valid("json"));
      if (!result.ok && result.reason === "conflict") {
        return c.json({ error: "conflict", meetingRoom: result.meetingRoom }, 409);
      }
      if (!result.ok && result.reason === "forbidden") {
        return c.json({ error: "Forbidden" }, 403);
      }
      if (!result.ok) return c.json({ error: "Meeting room not found" }, 404);
      return c.json({ meetingRoom: result.meetingRoom });
    },
  )
  .get("/meeting-rooms/:artifactId/meetings", async (c) => {
    const userId = c.get("user").id as UserId;
    const artifactId = c.req.param("artifactId") as ArtifactId;
    const result = await listMeetings(userId, artifactId);
    if (!result.ok) return c.json({ error: "Meeting room not found" }, 404);
    return c.json({ meetings: result.meetings });
  })
  .post("/meeting-rooms/:artifactId/meetings/start", async (c) => {
      const userId = c.get("user").id as UserId;
      const artifactId = c.req.param("artifactId") as ArtifactId;
      let input: StartMeetingInput = {};
      try {
        const raw = await c.req.json();
        input = StartMeetingInput.parse(raw ?? {});
      } catch {
        input = {};
      }
      const result = await startMeeting(userId, artifactId, input);
      if (!result.ok && result.reason === "already_live") {
        return c.json({ error: "Meeting already live", meeting: result.meeting }, 409);
      }
      if (!result.ok && result.reason === "forbidden") {
        return c.json({ error: "Forbidden" }, 403);
      }
      if (!result.ok) return c.json({ error: "Meeting room not found" }, 404);
      return c.json({ meeting: result.meeting }, 201);
    })
  .get("/meetings/:meetingId", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const result = await getMeeting(userId, meetingId);
    if (!result.ok) return c.json({ error: "Meeting not found" }, 404);
    return c.json({ meeting: result.meeting });
  })
  .get("/meetings/:meetingId/join-credentials", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const result = await getMeetingJoinCredentials(userId, meetingId);
    if (!result.ok && result.reason === "forbidden") {
      return c.json({ error: "Forbidden" }, 403);
    }
    if (!result.ok) return c.json({ error: "Meeting not found" }, 404);
    return c.json({ credentials: result.credentials, meeting: result.meeting });
  })
  .post("/meetings/:meetingId/end", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const result = await endMeeting(userId, meetingId);
    if (!result.ok && result.reason === "forbidden") {
      return c.json({ error: "Forbidden" }, 403);
    }
    if (!result.ok) return c.json({ error: "Meeting not found" }, 404);
    return c.json({ meeting: result.meeting });
  })
  .post("/meetings/:meetingId/join", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const result = await joinMeeting(userId, meetingId);
    if (!result.ok) return c.json({ error: "Meeting not found" }, 404);
    return c.json({ meeting: result.meeting, attendee: result.attendee });
  })
  .post("/meetings/:meetingId/leave", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const result = await leaveMeeting(userId, meetingId);
    if (!result.ok) return c.json({ error: "Meeting not found" }, 404);
    return c.json({ meeting: result.meeting });
  })
  .get("/meetings/:meetingId/attendees", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const result = await listMeetingAttendees(userId, meetingId);
    if (!result.ok) return c.json({ error: "Meeting not found" }, 404);
    return c.json({ attendees: result.attendees });
  })
  .post("/meetings/:meetingId/attendees/:attendeeId/admit", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const attendeeId = c.req.param("attendeeId") as MeetingAttendeeId;
    const result = await admitAttendee(userId, meetingId, attendeeId);
    if (!result.ok && result.reason === "forbidden") {
      return c.json({ error: "Forbidden" }, 403);
    }
    if (!result.ok) return c.json({ error: "Not found" }, 404);
    return c.json({ attendee: result.attendee });
  })
  .post("/meetings/:meetingId/attendees/:attendeeId/reject", async (c) => {
    const userId = c.get("user").id as UserId;
    const meetingId = c.req.param("meetingId") as MeetingId;
    const attendeeId = c.req.param("attendeeId") as MeetingAttendeeId;
    const result = await rejectAttendee(userId, meetingId, attendeeId);
    if (!result.ok && result.reason === "forbidden") {
      return c.json({ error: "Forbidden" }, 403);
    }
    if (!result.ok) return c.json({ error: "Not found" }, 404);
    return c.json({ attendee: result.attendee });
  });
