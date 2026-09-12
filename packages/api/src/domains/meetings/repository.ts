import type {
  ArtifactId,
  MeetingAttendeeId,
  MeetingId,
  MeetingJoinPolicy,
  MeetingStatus,
  UserId,
} from "@denser/contracts";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../../db/client.js";
import {
  meeting,
  meetingAttendee,
  meetingRoom,
  type MeetingAttendeeRow,
  type MeetingRoomRow,
  type MeetingRow,
} from "../../db/schema/meeting.js";

export type { MeetingAttendeeRow, MeetingRoomRow, MeetingRow };

export async function insertMeetingRoomRow(input: {
  artifactId: ArtifactId;
  joinPolicy?: MeetingJoinPolicy;
  hostUserIds: UserId[];
  cameraOnJoin?: boolean;
  micOnJoin?: boolean;
  recordSession?: boolean;
  transcribe?: boolean;
  generateNotes?: boolean;
}): Promise<MeetingRoomRow> {
  const [created] = await db
    .insert(meetingRoom)
    .values({
      artifactId: input.artifactId,
      joinPolicy: input.joinPolicy ?? "open",
      hostUserIds: input.hostUserIds,
      cameraOnJoin: input.cameraOnJoin ?? true,
      micOnJoin: input.micOnJoin ?? true,
      recordSession: input.recordSession ?? false,
      transcribe: input.transcribe ?? false,
      generateNotes: input.generateNotes ?? false,
    })
    .returning();
  if (!created) throw new Error("Failed to create meeting room row");
  return created;
}

export async function findMeetingRoomByArtifactId(
  artifactId: ArtifactId,
): Promise<MeetingRoomRow | undefined> {
  return db.query.meetingRoom.findFirst({ where: eq(meetingRoom.artifactId, artifactId) });
}

export async function updateMeetingRoomRow(
  artifactId: ArtifactId,
  patch: Partial<{
    joinPolicy: MeetingJoinPolicy;
    hostUserIds: UserId[];
    cameraOnJoin: boolean;
    micOnJoin: boolean;
    recordSession: boolean;
    transcribe: boolean;
    generateNotes: boolean;
  }>,
): Promise<MeetingRoomRow | undefined> {
  const [updated] = await db
    .update(meetingRoom)
    .set(patch)
    .where(eq(meetingRoom.artifactId, artifactId))
    .returning();
  return updated;
}

export async function insertMeetingRow(input: {
  meetingRoomArtifactId: ArtifactId;
  status: MeetingStatus;
  startedBy?: UserId | null;
  startedAt?: Date | null;
  livekitRoomName?: string | null;
  recordSession?: boolean | null;
  transcribe?: boolean | null;
  generateNotes?: boolean | null;
}): Promise<MeetingRow> {
  const [created] = await db
    .insert(meeting)
    .values({
      meetingRoomArtifactId: input.meetingRoomArtifactId,
      status: input.status,
      startedBy: input.startedBy ?? null,
      startedAt: input.startedAt ?? null,
      livekitRoomName: input.livekitRoomName ?? null,
      recordSession: input.recordSession ?? null,
      transcribe: input.transcribe ?? null,
      generateNotes: input.generateNotes ?? null,
    })
    .returning();
  if (!created) throw new Error("Failed to create meeting row");
  return created;
}

export async function findMeetingById(id: MeetingId): Promise<MeetingRow | undefined> {
  return db.query.meeting.findFirst({ where: eq(meeting.id, id) });
}

export async function findMeetingByTranscriptionId(
  transcriptionId: import("@denser/contracts").TranscriptionId,
): Promise<MeetingRow | undefined> {
  return db.query.meeting.findFirst({ where: eq(meeting.transcriptionId, transcriptionId) });
}

export async function findLiveMeetingForRoom(
  meetingRoomArtifactId: ArtifactId,
): Promise<MeetingRow | undefined> {
  return db.query.meeting.findFirst({
    where: and(
      eq(meeting.meetingRoomArtifactId, meetingRoomArtifactId),
      eq(meeting.status, "live"),
    ),
  });
}

export async function listMeetingsForRoom(
  meetingRoomArtifactId: ArtifactId,
): Promise<MeetingRow[]> {
  return db.query.meeting.findMany({
    where: eq(meeting.meetingRoomArtifactId, meetingRoomArtifactId),
    orderBy: [desc(meeting.createdAt)],
  });
}

export async function updateMeetingStatus(
  id: MeetingId,
  patch: Partial<{
    status: MeetingStatus;
    endedAt: Date | null;
    startedAt: Date | null;
    startedBy: UserId | null;
    livekitRoomName: string | null;
  }>,
): Promise<MeetingRow | undefined> {
  const [updated] = await db.update(meeting).set(patch).where(eq(meeting.id, id)).returning();
  return updated;
}

export async function updateMeetingLinks(
  id: MeetingId,
  patch: Partial<{
    recordingArtifactId: ArtifactId | null;
    transcriptionId: import("@denser/contracts").TranscriptionId | null;
    notesArtifactId: ArtifactId | null;
  }>,
): Promise<MeetingRow | undefined> {
  const [updated] = await db.update(meeting).set(patch).where(eq(meeting.id, id)).returning();
  return updated;
}

export async function upsertAttendee(input: {
  meetingId: MeetingId;
  userId: UserId;
  admitState: MeetingAttendeeRow["admitState"];
  joinedAt?: Date | null;
  isCameraOn?: boolean;
  isMicrophoneOn?: boolean;
}): Promise<MeetingAttendeeRow> {
  const existing = await db.query.meetingAttendee.findFirst({
    where: and(eq(meetingAttendee.meetingId, input.meetingId), eq(meetingAttendee.userId, input.userId)),
  });
  if (existing) {
    const [updated] = await db
      .update(meetingAttendee)
      .set({
        admitState: input.admitState,
        joinedAt: input.joinedAt ?? existing.joinedAt,
        leftAt: null,
        isCameraOn: input.isCameraOn ?? existing.isCameraOn,
        isMicrophoneOn: input.isMicrophoneOn ?? existing.isMicrophoneOn,
      })
      .where(eq(meetingAttendee.id, existing.id))
      .returning();
    if (!updated) throw new Error("Failed to update meeting attendee");
    return updated;
  }

  const [created] = await db
    .insert(meetingAttendee)
    .values({
      meetingId: input.meetingId,
      userId: input.userId,
      admitState: input.admitState,
      joinedAt: input.joinedAt ?? new Date(),
      isCameraOn: input.isCameraOn ?? false,
      isMicrophoneOn: input.isMicrophoneOn ?? false,
    })
    .returning();
  if (!created) throw new Error("Failed to create meeting attendee");
  return created;
}

export async function findAttendee(
  meetingId: MeetingId,
  userId: UserId,
): Promise<MeetingAttendeeRow | undefined> {
  return db.query.meetingAttendee.findFirst({
    where: and(eq(meetingAttendee.meetingId, meetingId), eq(meetingAttendee.userId, userId)),
  });
}

export async function findAttendeeById(
  id: MeetingAttendeeId,
): Promise<MeetingAttendeeRow | undefined> {
  return db.query.meetingAttendee.findFirst({ where: eq(meetingAttendee.id, id) });
}

export async function markAttendeeLeft(
  meetingId: MeetingId,
  userId: UserId,
): Promise<MeetingAttendeeRow | undefined> {
  const [updated] = await db
    .update(meetingAttendee)
    .set({ leftAt: new Date() })
    .where(
      and(
        eq(meetingAttendee.meetingId, meetingId),
        eq(meetingAttendee.userId, userId),
        isNull(meetingAttendee.leftAt),
      ),
    )
    .returning();
  return updated;
}

export async function setAttendeeAdmitState(
  id: MeetingAttendeeId,
  admitState: MeetingAttendeeRow["admitState"],
  joinedAt?: Date | null,
): Promise<MeetingAttendeeRow | undefined> {
  const [updated] = await db
    .update(meetingAttendee)
    .set({
      admitState,
      ...(joinedAt !== undefined ? { joinedAt } : {}),
      leftAt: null,
    })
    .where(eq(meetingAttendee.id, id))
    .returning();
  return updated;
}

export async function listAttendees(meetingId: MeetingId): Promise<MeetingAttendeeRow[]> {
  return db.query.meetingAttendee.findMany({
    where: eq(meetingAttendee.meetingId, meetingId),
  });
}

export async function countActiveAttendees(meetingId: MeetingId): Promise<number> {
  const rows = await db.query.meetingAttendee.findMany({
    where: and(eq(meetingAttendee.meetingId, meetingId), isNull(meetingAttendee.leftAt)),
  });
  return rows.filter((row) => row.admitState === "joined" || row.admitState === "admitted").length;
}
