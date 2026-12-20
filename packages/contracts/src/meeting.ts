import { z } from "zod";
import { ArtifactSummary, TranscriptionStatus } from "./domain.js";
import { ArtifactLocationId, ArtifactLocationKind } from "./artifact-location.js";
import {
  ArtifactId,
  MeetingAttendeeId,
  MeetingId,
  SpaceId,
  TranscriptionId,
  UserId,
} from "./ids.js";

/** Progress of Meeting-linked Transcription / Notes for history UI. */
export const MeetingPipelineStatus = z.enum(["none", "pending", "ready", "failed"]);
export type MeetingPipelineStatus = z.infer<typeof MeetingPipelineStatus>;

/** Room join gate — open enters call; knock waits for host Admit. */
export const MeetingJoinPolicy = z.enum(["open", "knock"]);
export type MeetingJoinPolicy = z.infer<typeof MeetingJoinPolicy>;

/**
 * Capture defaults (room) / overrides (Meeting). Wired end-to-end in W3;
 * contracts land in W1 so schema/API can store them.
 */
export const MeetingCaptureToggles = z.object({
  recordSession: z.boolean(),
  transcribe: z.boolean(),
  generateNotes: z.boolean(),
});
export type MeetingCaptureToggles = z.infer<typeof MeetingCaptureToggles>;

export const MeetingStatus = z.enum(["scheduled", "live", "ended", "cancelled"]);
export type MeetingStatus = z.infer<typeof MeetingStatus>;

/** Durable Meeting room artifact extension. */
export const MeetingRoomView = ArtifactSummary.extend({
  joinPolicy: MeetingJoinPolicy,
  hostUserIds: z.array(UserId),
  cameraOnJoin: z.boolean(),
  micOnJoin: z.boolean(),
  recordSession: z.boolean(),
  transcribe: z.boolean(),
  generateNotes: z.boolean(),
});
export type MeetingRoomView = z.infer<typeof MeetingRoomView>;

export const CreateMeetingRoomInput = z.object({
  title: z.string().trim().max(200).optional(),
  /** @deprecated Prefer locationKind / locationId. */
  spaceId: SpaceId.optional(),
  locationKind: ArtifactLocationKind.optional(),
  locationId: ArtifactLocationId.optional(),
  joinPolicy: MeetingJoinPolicy.optional(),
  hostUserIds: z.array(UserId).optional(),
  cameraOnJoin: z.boolean().optional(),
  micOnJoin: z.boolean().optional(),
  recordSession: z.boolean().optional(),
  transcribe: z.boolean().optional(),
  generateNotes: z.boolean().optional(),
});
export type CreateMeetingRoomInput = z.infer<typeof CreateMeetingRoomInput>;

export const PatchMeetingRoomInput = z.object({
  title: z.string().trim().max(200).optional(),
  joinPolicy: MeetingJoinPolicy.optional(),
  hostUserIds: z.array(UserId).optional(),
  cameraOnJoin: z.boolean().optional(),
  micOnJoin: z.boolean().optional(),
  recordSession: z.boolean().optional(),
  transcribe: z.boolean().optional(),
  generateNotes: z.boolean().optional(),
  version: z.number().int().positive(),
});
export type PatchMeetingRoomInput = z.infer<typeof PatchMeetingRoomInput>;

export const CreateMeetingRoomResponse = z.object({
  meetingRoom: MeetingRoomView,
});
export type CreateMeetingRoomResponse = z.infer<typeof CreateMeetingRoomResponse>;

export const GetMeetingRoomResponse = z.object({
  meetingRoom: MeetingRoomView,
});
export type GetMeetingRoomResponse = z.infer<typeof GetMeetingRoomResponse>;

export const PatchMeetingRoomResponse = z.object({
  meetingRoom: MeetingRoomView,
});
export type PatchMeetingRoomResponse = z.infer<typeof PatchMeetingRoomResponse>;

export const MeetingRoomConflictResponse = z.object({
  error: z.literal("conflict"),
  meetingRoom: MeetingRoomView,
});
export type MeetingRoomConflictResponse = z.infer<typeof MeetingRoomConflictResponse>;

/**
 * One Meeting occurrence (not an artifact). Hub for Recording / Transcription / Notes.
 */
export const MeetingView = z.object({
  id: MeetingId,
  meetingRoomArtifactId: ArtifactId,
  status: MeetingStatus,
  startedBy: UserId.nullable(),
  startedAt: z.string().datetime().nullable(),
  endedAt: z.string().datetime().nullable(),
  scheduledStartsAt: z.string().datetime().nullable().optional(),
  scheduledEndsAt: z.string().datetime().nullable().optional(),
  calendarEventId: z.string().uuid().nullable().optional(),
  conversationMessageId: z.string().uuid().nullable().optional(),
  recordingArtifactId: ArtifactId.nullable(),
  transcriptionId: TranscriptionId.nullable(),
  notesArtifactId: ArtifactId.nullable(),
  /** Resolved Transcription row status (`none` when no transcription linked). */
  transcriptionStatus: TranscriptionStatus,
  /** Notes pipeline for this Meeting (`none` when generate-notes is off / not started). */
  notesStatus: MeetingPipelineStatus,
  livekitRoomName: z.string().nullable(),
  /** Per-Meeting capture overrides; null fields mean inherit room defaults. */
  recordSession: z.boolean().nullable(),
  transcribe: z.boolean().nullable(),
  generateNotes: z.boolean().nullable(),
});
export type MeetingView = z.infer<typeof MeetingView>;

export const ListMeetingsResponse = z.object({
  meetings: z.array(MeetingView),
});
export type ListMeetingsResponse = z.infer<typeof ListMeetingsResponse>;

export const GetMeetingResponse = z.object({
  meeting: MeetingView,
});
export type GetMeetingResponse = z.infer<typeof GetMeetingResponse>;

export const StartMeetingInput = z.object({
  /** Soft “meeting started” card in a Conversation (opt-in). */
  notifyConversationId: ArtifactId.optional(),
  recordSession: z.boolean().optional(),
  transcribe: z.boolean().optional(),
  generateNotes: z.boolean().optional(),
});
export type StartMeetingInput = z.infer<typeof StartMeetingInput>;

export const StartMeetingResponse = z.object({
  meeting: MeetingView,
});
export type StartMeetingResponse = z.infer<typeof StartMeetingResponse>;

export const EndMeetingResponse = z.object({
  meeting: MeetingView,
});
export type EndMeetingResponse = z.infer<typeof EndMeetingResponse>;

export const MeetingJoinCredentials = z.object({
  url: z.string(),
  token: z.string(),
  roomName: z.string(),
});
export type MeetingJoinCredentials = z.infer<typeof MeetingJoinCredentials>;

export const GetMeetingJoinCredentialsResponse = z.object({
  credentials: MeetingJoinCredentials,
  meeting: MeetingView,
});
export type GetMeetingJoinCredentialsResponse = z.infer<typeof GetMeetingJoinCredentialsResponse>;

export const MeetingAttendeeMedia = z.object({
  cameraOn: z.boolean(),
  micOn: z.boolean(),
  isScreenSharing: z.boolean(),
});
export type MeetingAttendeeMedia = z.infer<typeof MeetingAttendeeMedia>;

/**
 * Knock/admit lifecycle of one attendee row. `waiting` means the guest knocked
 * and the host has not answered yet; `rejected` means the host declined.
 * `admitted` is true for `joined` and `admitted` rows.
 */
export const MeetingAttendeeAdmitState = z.enum([
  "waiting",
  "joined",
  "admitted",
  "rejected",
]);
export type MeetingAttendeeAdmitState = z.infer<typeof MeetingAttendeeAdmitState>;

export const MeetingAttendeeView = z.object({
  id: MeetingAttendeeId,
  meetingId: MeetingId,
  userId: UserId,
  /** Display name resolved server-side; null when the user row is missing. */
  name: z.string().nullable(),
  joinedAt: z.string().datetime().nullable(),
  leftAt: z.string().datetime().nullable(),
  admitted: z.boolean(),
  admitState: MeetingAttendeeAdmitState,
  media: MeetingAttendeeMedia,
});
export type MeetingAttendeeView = z.infer<typeof MeetingAttendeeView>;

export const ListMeetingAttendeesResponse = z.object({
  attendees: z.array(MeetingAttendeeView),
});
export type ListMeetingAttendeesResponse = z.infer<typeof ListMeetingAttendeesResponse>;

/** Client → server: join the live-update room for a meeting room artifact. */
export const MEETING_ROOM_SUBSCRIBE_EVENT = "meeting-room.subscribe" as const;
export const MEETING_ROOM_UNSUBSCRIBE_EVENT = "meeting-room.unsubscribe" as const;

/** Server → client: a Meeting in this room changed (started, ended). */
export const MEETING_UPDATED_EVENT = "meeting.updated" as const;
/** Server → client: an attendee row changed (knocked, admitted, rejected, left). */
export const MEETING_ATTENDEE_UPDATED_EVENT = "meeting.attendee.updated" as const;

export const MeetingRoomSubscribeInput = z.object({
  meetingRoomId: ArtifactId,
});
export type MeetingRoomSubscribeInput = z.infer<typeof MeetingRoomSubscribeInput>;
