import type {
  ArtifactId,
  CreateMeetingRoomInput,
  MeetingAttendeeId,
  MeetingId,
  PatchMeetingRoomInput,
  StartMeetingInput,
  UserId,
} from "@denser/contracts";
import * as artifactRepository from "../artifacts/repository.js";
import { resolveArtifactFiling } from "../artifacts/resolve-artifact-filing.js";
import { requireArtifactAccess } from "../tenancy/access.js";
import { getPort } from "../../ports/container.js";
import { db } from "../../db/client.js";
import { user } from "../../db/schema/auth.js";
import { eq, inArray } from "drizzle-orm";
import {
  toMeetingAttendeeView,
  toMeetingRoomView,
  toMeetingView,
} from "./mapper.js";
import * as meetingRepository from "./repository.js";
import { applyCaptureToggleImplications } from "./capture-toggles.js";
import { isMeetingHost, resolveHostUserIds } from "./meeting-hosts.js";
import { enrichMeetingView, enrichMeetingViews } from "./enrich-meeting-view.js";
import { runPostMeetingJobs, resolveMeetingCaptureToggles } from "./post-meeting-jobs.js";
import {
  cancelEmptyAutoEnd,
  scheduleEmptyAutoEnd,
} from "./empty-auto-end.js";
import {
  emitMeetingAttendeeUpdated,
  emitMeetingUpdated,
} from "../../realtime/emit.js";

async function resolveAttendeeName(userId: UserId): Promise<string | null> {
  const [row] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return row?.name ?? null;
}

async function loadRoom(userId: UserId, artifactId: ArtifactId) {
  const artifactRow = await requireArtifactAccess(userId, artifactId);
  if (!artifactRow || artifactRow.kind !== "meeting_room") {
    return null;
  }
  const room = await meetingRepository.findMeetingRoomByArtifactId(artifactId);
  if (!room) return null;
  return { artifactRow, room };
}

export async function createMeetingRoom(userId: UserId, input: CreateMeetingRoomInput) {
  const filingResult = await resolveArtifactFiling(userId, {
    spaceId: input.spaceId,
    locationKind: input.locationKind,
    locationId: input.locationId,
  });
  if (!filingResult.ok) {
    return {
      ok: false as const,
      reason:
        filingResult.reason === "invalid_location"
          ? ("invalid_location" as const)
          : ("not_found" as const),
    };
  }

  const title = input.title?.trim() || "Meeting room";
  const artifactRow = await artifactRepository.insertMeetingRoomArtifact({
    title,
    spaceId: filingResult.filing.spaceId,
    rootSpaceId: filingResult.filing.rootSpaceId,
    createdBy: userId,
    locationKind: filingResult.filing.locationKind,
    locationId: filingResult.filing.locationId,
  });

  const hostUserIds = resolveHostUserIds(input.hostUserIds, userId);
  const capture = applyCaptureToggleImplications(
    { recordSession: false, transcribe: false, generateNotes: false },
    {
      ...(input.recordSession !== undefined ? { recordSession: input.recordSession } : {}),
      ...(input.transcribe !== undefined ? { transcribe: input.transcribe } : {}),
      ...(input.generateNotes !== undefined ? { generateNotes: input.generateNotes } : {}),
    },
  );
  const room = await meetingRepository.insertMeetingRoomRow({
    artifactId: artifactRow.id,
    hostUserIds,
    ...(input.joinPolicy !== undefined ? { joinPolicy: input.joinPolicy } : {}),
    ...(input.cameraOnJoin !== undefined ? { cameraOnJoin: input.cameraOnJoin } : {}),
    ...(input.micOnJoin !== undefined ? { micOnJoin: input.micOnJoin } : {}),
    ...capture,
  });

  return {
    ok: true as const,
    meetingRoom: toMeetingRoomView(artifactRow, room),
  };
}

export async function getMeetingRoom(userId: UserId, artifactId: ArtifactId) {
  const loaded = await loadRoom(userId, artifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  return {
    ok: true as const,
    meetingRoom: toMeetingRoomView(loaded.artifactRow, loaded.room),
  };
}

export async function patchMeetingRoom(
  userId: UserId,
  artifactId: ArtifactId,
  input: PatchMeetingRoomInput,
) {
  const loaded = await loadRoom(userId, artifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  if (!isMeetingHost(loaded.room.hostUserIds, loaded.artifactRow.createdBy, userId)) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  const updatedArtifact = await artifactRepository.updateArtifactWithVersion({
    artifactId,
    expectedVersion: input.version,
    title: input.title?.trim() || loaded.artifactRow.title,
  });
  if (!updatedArtifact) {
    return {
      ok: false as const,
      reason: "conflict" as const,
      meetingRoom: toMeetingRoomView(loaded.artifactRow, loaded.room),
    };
  }

  const capturePatch =
    input.recordSession !== undefined ||
    input.transcribe !== undefined ||
    input.generateNotes !== undefined
      ? applyCaptureToggleImplications(
          {
            recordSession: loaded.room.recordSession,
            transcribe: loaded.room.transcribe,
            generateNotes: loaded.room.generateNotes,
          },
          {
            ...(input.recordSession !== undefined ? { recordSession: input.recordSession } : {}),
            ...(input.transcribe !== undefined ? { transcribe: input.transcribe } : {}),
            ...(input.generateNotes !== undefined ? { generateNotes: input.generateNotes } : {}),
          },
        )
      : null;

  const room =
    (await meetingRepository.updateMeetingRoomRow(artifactId, {
      ...(input.joinPolicy !== undefined ? { joinPolicy: input.joinPolicy } : {}),
      ...(input.hostUserIds !== undefined
        ? { hostUserIds: resolveHostUserIds(input.hostUserIds, loaded.artifactRow.createdBy) }
        : {}),
      ...(input.cameraOnJoin !== undefined ? { cameraOnJoin: input.cameraOnJoin } : {}),
      ...(input.micOnJoin !== undefined ? { micOnJoin: input.micOnJoin } : {}),
      ...(capturePatch ?? {}),
    })) ?? loaded.room;

  return {
    ok: true as const,
    meetingRoom: toMeetingRoomView(updatedArtifact, room),
  };
}

export async function listMeetings(userId: UserId, meetingRoomArtifactId: ArtifactId) {
  const loaded = await loadRoom(userId, meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  const rows = await meetingRepository.listMeetingsForRoom(meetingRoomArtifactId);
  return { ok: true as const, meetings: await enrichMeetingViews(rows, loaded.room) };
}

export async function getMeeting(userId: UserId, meetingId: MeetingId) {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row) return { ok: false as const, reason: "not_found" as const };
  const loaded = await loadRoom(userId, row.meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  return { ok: true as const, meeting: await enrichMeetingView(row, loaded.room) };
}

export async function startMeeting(
  userId: UserId,
  meetingRoomArtifactId: ArtifactId,
  input: StartMeetingInput = {},
) {
  const loaded = await loadRoom(userId, meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  if (!isMeetingHost(loaded.room.hostUserIds, loaded.artifactRow.createdBy, userId)) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  const existingLive = await meetingRepository.findLiveMeetingForRoom(meetingRoomArtifactId);
  if (existingLive) {
    return { ok: false as const, reason: "already_live" as const, meeting: toMeetingView(existingLive) };
  }

  const livekitRoomName = `meeting_${meetingRoomArtifactId}_${Date.now()}`;
  await getPort("liveKitMeetingMedia").ensureRoom(livekitRoomName);

  const hasCaptureOverride =
    input.recordSession !== undefined ||
    input.transcribe !== undefined ||
    input.generateNotes !== undefined;
  const captureOverride = hasCaptureOverride
    ? applyCaptureToggleImplications(
        {
          recordSession: loaded.room.recordSession,
          transcribe: loaded.room.transcribe,
          generateNotes: loaded.room.generateNotes,
        },
        {
          ...(input.recordSession !== undefined ? { recordSession: input.recordSession } : {}),
          ...(input.transcribe !== undefined ? { transcribe: input.transcribe } : {}),
          ...(input.generateNotes !== undefined ? { generateNotes: input.generateNotes } : {}),
        },
      )
    : null;

  let created;
  try {
    created = await meetingRepository.insertMeetingRow({
      meetingRoomArtifactId,
      status: "live",
      startedBy: userId,
      startedAt: new Date(),
      livekitRoomName,
      recordSession: captureOverride?.recordSession ?? null,
      transcribe: captureOverride?.transcribe ?? null,
      generateNotes: captureOverride?.generateNotes ?? null,
    });
  } catch {
    await getPort("liveKitMeetingMedia").deleteRoom(livekitRoomName);
    const raced = await meetingRepository.findLiveMeetingForRoom(meetingRoomArtifactId);
    if (raced) {
      return { ok: false as const, reason: "already_live" as const, meeting: toMeetingView(raced) };
    }
    throw new Error("Failed to start meeting");
  }

  const hostAttendee = await meetingRepository.upsertAttendee({
    meetingId: created.id,
    userId,
    admitState: "joined",
    joinedAt: new Date(),
    isCameraOn: loaded.room.cameraOnJoin,
    isMicrophoneOn: loaded.room.micOnJoin,
  });

  // Emit before the egress start below: recording setup talks to LiveKit and
  // must not delay the lobby learning the meeting is live.
  emitMeetingUpdated(created.meetingRoomArtifactId, toMeetingView(created));
  emitMeetingAttendeeUpdated(
    created.meetingRoomArtifactId,
    toMeetingAttendeeView(hostAttendee, await resolveAttendeeName(userId)),
  );

  const toggles = resolveMeetingCaptureToggles(loaded.room, created);
  const wantsCapture =
    toggles.recordSession || (toggles.transcribe && !toggles.recordSession);
  if (wantsCapture) {
    try {
      await getPort("meetingEgress").start({
        meetingId: created.id,
        livekitRoomName,
        audioOnly: !toggles.recordSession && toggles.transcribe,
      });
    } catch (error) {
      console.error("[meetings] egress start failed", created.id, error);
    }
  }

  return { ok: true as const, meeting: toMeetingView(created) };
}

export async function endMeeting(userId: UserId, meetingId: MeetingId) {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row || row.status !== "live") {
    return { ok: false as const, reason: "not_found" as const };
  }
  const loaded = await loadRoom(userId, row.meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  if (!isMeetingHost(loaded.room.hostUserIds, loaded.artifactRow.createdBy, userId)) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  await cancelEmptyAutoEnd(meetingId);

  const livekitRoomName = row.livekitRoomName;
  const updated = await meetingRepository.updateMeetingStatus(meetingId, {
    status: "ended",
    endedAt: new Date(),
    livekitRoomName: null,
  });
  if (!updated) return { ok: false as const, reason: "not_found" as const };

  // Emit before the post-meeting work below: it must not delay the lobby
  // returning to idle, and a LiveKit failure must not swallow the event.
  emitMeetingUpdated(row.meetingRoomArtifactId, toMeetingView(updated));

  let meeting = updated;
  try {
    meeting = await runPostMeetingJobs({
      meeting: updated,
      room: loaded.room,
      hostUserId: userId,
      livekitRoomName,
    });
  } catch (error) {
    console.error("[meetings] post-meeting jobs failed", meetingId, error);
  }

  if (livekitRoomName) {
    try {
      await getPort("liveKitMeetingMedia").deleteRoom(livekitRoomName);
    } catch (error) {
      console.error("[meetings] livekit room delete failed", meetingId, error);
    }
  }
  const ended = await enrichMeetingView(meeting, loaded.room).catch((error) => {
    console.error("[meetings] enrich ended meeting view failed", meetingId, error);
    return toMeetingView(meeting);
  });
  return { ok: true as const, meeting: ended };
}

export async function getMeetingJoinCredentials(userId: UserId, meetingId: MeetingId) {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row || row.status !== "live" || !row.livekitRoomName) {
    return { ok: false as const, reason: "not_found" as const };
  }
  const loaded = await loadRoom(userId, row.meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };

  const attendee = await meetingRepository.findAttendee(meetingId, userId);
  const allowed =
    isMeetingHost(loaded.room.hostUserIds, loaded.artifactRow.createdBy, userId) ||
    (attendee != null &&
      attendee.leftAt == null &&
      (attendee.admitState === "joined" || attendee.admitState === "admitted"));
  if (!allowed) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  const [userRow] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  const credentials = await getPort("liveKitMeetingMedia").mintParticipantToken({
    roomName: row.livekitRoomName,
    identity: userId,
    name: userRow?.name ?? "Participant",
    meetingId: row.id,
    meetingRoomArtifactId: row.meetingRoomArtifactId,
  });

  return {
    ok: true as const,
    credentials,
    meeting: toMeetingView(row),
  };
}

export async function joinMeeting(userId: UserId, meetingId: MeetingId) {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row || row.status !== "live") {
    return { ok: false as const, reason: "not_found" as const };
  }
  const loaded = await loadRoom(userId, row.meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };

  const admitState =
    loaded.room.joinPolicy === "knock" &&
      !isMeetingHost(loaded.room.hostUserIds, loaded.artifactRow.createdBy, userId)
      ? ("waiting" as const)
      : ("joined" as const);

  const attendee = await meetingRepository.upsertAttendee({
    meetingId,
    userId,
    admitState,
    joinedAt: admitState === "joined" ? new Date() : null,
    isCameraOn: loaded.room.cameraOnJoin,
    isMicrophoneOn: loaded.room.micOnJoin,
  });

  if (admitState === "joined" || admitState === "admitted") {
    await cancelEmptyAutoEnd(meetingId);
  }

  const attendeeName = await resolveAttendeeName(userId);
  emitMeetingAttendeeUpdated(
    row.meetingRoomArtifactId,
    toMeetingAttendeeView(attendee, attendeeName),
  );

  return {
    ok: true as const,
    meeting: toMeetingView(row),
    attendee: toMeetingAttendeeView(attendee, attendeeName),
  };
}

export async function leaveMeeting(userId: UserId, meetingId: MeetingId) {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row) return { ok: false as const, reason: "not_found" as const };
  const loaded = await loadRoom(userId, row.meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };

  const left = await meetingRepository.markAttendeeLeft(meetingId, userId);
  if (left) {
    emitMeetingAttendeeUpdated(
      row.meetingRoomArtifactId,
      toMeetingAttendeeView(left, await resolveAttendeeName(userId)),
    );
  }

  if (row.status === "live") {
    const active = await meetingRepository.countActiveAttendees(meetingId);
    if (active === 0) {
      await scheduleEmptyAutoEnd(meetingId);
    }
  }

  const latest = await meetingRepository.findMeetingById(meetingId);
  return {
    ok: true as const,
    meeting: toMeetingView(latest ?? row),
  };
}

export async function admitAttendee(
  userId: UserId,
  meetingId: MeetingId,
  attendeeId: MeetingAttendeeId,
) {
  return setAdmit(userId, meetingId, attendeeId, "admitted");
}

export async function rejectAttendee(
  userId: UserId,
  meetingId: MeetingId,
  attendeeId: MeetingAttendeeId,
) {
  return setAdmit(userId, meetingId, attendeeId, "rejected");
}

async function setAdmit(
  userId: UserId,
  meetingId: MeetingId,
  attendeeId: MeetingAttendeeId,
  admitState: "admitted" | "rejected",
) {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row || row.status !== "live") {
    return { ok: false as const, reason: "not_found" as const };
  }
  const loaded = await loadRoom(userId, row.meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  if (!isMeetingHost(loaded.room.hostUserIds, loaded.artifactRow.createdBy, userId)) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  const attendee = await meetingRepository.findAttendeeById(attendeeId);
  if (!attendee || attendee.meetingId !== meetingId) {
    return { ok: false as const, reason: "not_found" as const };
  }

  const updated = await meetingRepository.setAttendeeAdmitState(
    attendeeId,
    admitState,
    admitState === "admitted" ? new Date() : null,
  );
  if (!updated) return { ok: false as const, reason: "not_found" as const };

  if (admitState === "admitted") {
    await cancelEmptyAutoEnd(meetingId);
  }

  const attendeeName = await resolveAttendeeName(updated.userId);
  emitMeetingAttendeeUpdated(
    row.meetingRoomArtifactId,
    toMeetingAttendeeView(updated, attendeeName),
  );

  return {
    ok: true as const,
    attendee: toMeetingAttendeeView(updated, attendeeName),
  };
}

export async function listMeetingAttendees(userId: UserId, meetingId: MeetingId) {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row) return { ok: false as const, reason: "not_found" as const };
  const loaded = await loadRoom(userId, row.meetingRoomArtifactId);
  if (!loaded) return { ok: false as const, reason: "not_found" as const };
  const attendees = await meetingRepository.listAttendees(meetingId);
  // Attendee rows only carry userId, so resolve display names from the auth
  // user table — otherwise the host cannot tell who is knocking.
  const userIds = [...new Set(attendees.map((attendee) => attendee.userId))];
  const nameByUserId = new Map<UserId, string | null>();
  if (userIds.length > 0) {
    const userRows = await db
      .select({ id: user.id, name: user.name })
      .from(user)
      .where(inArray(user.id, userIds));
    for (const userRow of userRows) {
      nameByUserId.set(userRow.id as UserId, userRow.name);
    }
  }
  return {
    ok: true as const,
    attendees: attendees.map((attendee) =>
      toMeetingAttendeeView(attendee, nameByUserId.get(attendee.userId) ?? null),
    ),
  };
}

