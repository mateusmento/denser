import type {
  MeetingAttendeeView,
  MeetingJoinPolicy,
  MeetingRoomView,
  MeetingView,
  UserId,
} from "@denser/contracts";
import type { MeetingHistoryPanelView, MeetingHistoryRowView } from "../history-types.js";
import type { MeetingInCallAttendeeView } from "../incall-types.js";
import type {
  MeetingLobbyAttendeeView,
  MeetingLobbyPanelView,
  MeetingLobbyPhase,
} from "../types.js";

/** Upsert a meeting event into the cached meeting list, newest first as listed. */
export function applyMeetingUpdated(
  meetings: readonly MeetingView[] | undefined,
  updated: MeetingView,
): MeetingView[] {
  const current = meetings ?? [];
  const index = current.findIndex((meeting) => meeting.id === updated.id);
  if (index === -1) return [updated, ...current];
  return current.map((meeting, i) => (i === index ? updated : meeting));
}

/** True once a meeting is over and nobody can join it anymore. */
export function didMeetingEnd(meeting: MeetingView): boolean {
  return meeting.status === "ended" || meeting.status === "cancelled";
}

/** People already in the call, for the lobby — none once there is no live meeting. */
export function resolveLobbyAttendees(
  live: MeetingView | null,
  attendees: readonly MeetingAttendeeView[],
): MeetingLobbyAttendeeView[] {
  if (!live) return [];
  return mapPresentAttendees(attendees);
}

/**
 * Upsert an attendee event into the cached attendee list. A display name the
 * client already knows is kept when the event carries none.
 */
export function applyMeetingAttendeeUpdated(
  attendees: readonly MeetingAttendeeView[] | undefined,
  updated: MeetingAttendeeView,
): MeetingAttendeeView[] {
  const current = attendees ?? [];
  const index = current.findIndex((attendee) => attendee.id === updated.id);
  if (index === -1) return [...current, updated];
  return current.map((attendee, i) =>
    i === index ? { ...updated, name: updated.name ?? attendee.name } : attendee,
  );
}

export function mapLobbyAttendees(
  attendees: readonly MeetingAttendeeView[],
): MeetingLobbyAttendeeView[] {
  return attendees
    .filter((attendee) => attendee.leftAt == null)
    .map((attendee) => ({
      id: attendee.id,
      name: attendee.name ?? "Participant",
      admitted: attendee.admitted,
    }));
}

/** People already in the call, for the lobby. Waiting guests never appear here; admit lives in the call. */
export function mapPresentAttendees(
  attendees: readonly MeetingAttendeeView[],
): MeetingLobbyAttendeeView[] {
  return mapLobbyAttendees(attendees).filter((attendee) => attendee.admitted);
}

/** "Ana, Bruno and Carla are in the call" from the live attendee names. */
export function formatInCallSummary(names: readonly string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return `${names[0]} is in the call`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are in the call`;
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]} are in the call`;
  return `${names[0]}, ${names[1]} and ${names.length - 2} more are in the call`;
}

/** Attendees for the in-call People panel, keeping the waiting state visible to the host. */
export function mapInCallAttendees(
  attendees: readonly MeetingAttendeeView[],
): MeetingInCallAttendeeView[] {
  return attendees
    .filter((attendee) => attendee.leftAt == null)
    .map((attendee) => ({
      id: attendee.id,
      name: attendee.name ?? "Participant",
      admitted: attendee.admitted,
      waiting: !attendee.admitted && attendee.admitState === "waiting",
    }));
}

export function resolveLobbyPhase(input: {
  isHost: boolean;
  live: boolean;
  joinPolicy: MeetingJoinPolicy;
  /** Guest knocked and is still waiting for the host to answer. */
  waitingToJoin: boolean;
  /** The current user’s own attendee row for the live meeting, if any. */
  myAttendee?: MeetingAttendeeView | null;
}): MeetingLobbyPhase {
  const { isHost, live, joinPolicy, waitingToJoin, myAttendee } = input;
  if (!live) return isHost ? "idle_host" : "idle_guest";
  // A guest is only waiting while their own row is in the waiting state.
  // Once admitted they can join; once rejected they are back to knocking.
  if (
    !isHost &&
    waitingToJoin &&
    myAttendee != null &&
    myAttendee.admitState === "waiting"
  ) {
    return "waiting_admit";
  }
  if (joinPolicy === "knock" && !isHost) return "live_knock";
  return "live_open";
}

export function toggleJoinPolicy(joinPolicy: MeetingJoinPolicy): MeetingJoinPolicy {
  return joinPolicy === "knock" ? "open" : "knock";
}

export function isJoinPolicyKnock(joinPolicy: MeetingJoinPolicy): boolean {
  return joinPolicy === "knock";
}

export function joinPolicyLabel(joinPolicy: MeetingJoinPolicy): string {
  return joinPolicy === "knock" ? "Private meeting · knock to enter" : "Open meeting";
}

/** The room version guards the patch against concurrent updates. */
export function buildJoinPolicyPatchInput(
  version: number,
  joinPolicy: MeetingJoinPolicy,
): { joinPolicy: MeetingJoinPolicy; version: number } {
  return { joinPolicy, version };
}

export function applyJoinPolicy(
  room: MeetingRoomView,
  joinPolicy: MeetingJoinPolicy,
): MeetingRoomView {
  return { ...room, joinPolicy };
}

/**
 * A host is anyone on the host list, or the room's creator. Mirrors the
 * server rule in domains/meetings/meeting-hosts.ts.
 */
export function isMeetingHost(
  room: MeetingRoomView | null | undefined,
  userId: UserId | undefined,
): boolean {
  if (!room || !userId) return false;
  return room.hostUserIds.includes(userId) || room.createdBy === userId;
}

/** Capture is running when the live meeting (or the room, before it starts) asks for recording or transcription. */
export function resolveRecordingActive(
  live: MeetingView | null,
  room: MeetingRoomView | null | undefined,
): boolean {
  const record = live?.recordSession ?? room?.recordSession ?? false;
  const transcribe = live?.transcribe ?? room?.transcribe ?? false;
  return record || transcribe;
}

export function formatMeetingTime(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    return new Date(value).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

const MIC_BAR_FACTORS = [0.55, 0.75, 1, 0.85, 0.65];

/** Five mic-meter bar heights (px, 3..14) from a 0..1 level. */
export function micLevelBarHeights(level: number): number[] {
  const clamped = Math.min(1, Math.max(0, level));
  return MIC_BAR_FACTORS.map((factor) => Math.round(3 + clamped * 11 * factor));
}

/** Name chip text for the local preview: the user's name, or a bare "You" with no name. */
export function formatLocalName(name: string | null | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? `${trimmed} (you)` : "You";
}

export type BuildLobbyViewInput = {
  isRoomPending: boolean;
  isRoomError: boolean;
  room: MeetingRoomView | undefined;
  live: MeetingView | null;
  isHost: boolean;
  waitingToJoin: boolean;
  myAttendee: MeetingAttendeeView | null;
  /** The signed-in user's display name, for the preview name chip. */
  displayName: string | null | undefined;
  cameraOn: boolean;
  micOn: boolean;
  attendees: readonly MeetingAttendeeView[];
  previewStream: MediaStream | null | undefined;
  acting: boolean;
  actingAttendeeId: string | null;
};

/** Assemble the lobby panel view from the room sync state. */
export function buildLobbyView(input: BuildLobbyViewInput): MeetingLobbyPanelView {
  const { isRoomPending, isRoomError, room } = input;
  if (isRoomPending) {
    return {
      phase: "loading",
      roomTitle: "Meeting room",
      joinPolicy: "open",
      cameraOn: input.cameraOn,
      micOn: input.micOn,
      attendees: [],
      acting: input.acting,
      canManageAttendees: false,
      previewName: formatLocalName(input.displayName),
      recordingActive: false,
      transcribing: false,
    };
  }
  if (isRoomError || !room) {
    return {
      phase: "error",
      roomTitle: "Meeting room",
      joinPolicy: "open",
      cameraOn: input.cameraOn,
      micOn: input.micOn,
      attendees: [],
      acting: false,
      canManageAttendees: false,
      errorMessage: "Couldn’t load this meeting room.",
      previewName: formatLocalName(input.displayName),
      recordingActive: false,
      transcribing: false,
    };
  }

  const phase = resolveLobbyPhase({
    isHost: input.isHost,
    live: input.live !== null,
    joinPolicy: room.joinPolicy,
    waitingToJoin: input.waitingToJoin,
    myAttendee: input.myAttendee,
  });

  return {
    phase,
    roomTitle: room.title || "Meeting room",
    joinPolicy: room.joinPolicy,
    cameraOn: input.cameraOn,
    micOn: input.micOn,
    attendees: resolveLobbyAttendees(input.live, input.attendees),
    previewStream: input.previewStream,
    acting: input.acting,
    canManageAttendees: input.isHost,
    actingAttendeeId: input.actingAttendeeId,
    previewName: formatLocalName(input.displayName),
    recordingActive: resolveRecordingActive(input.live, room),
    transcribing: input.live?.transcribe ?? room?.transcribe ?? false,
  };
}

export type BuildHistoryViewInput = {
  isMeetingsPending: boolean;
  isRoomPending: boolean;
  isMeetingsError: boolean;
  room: MeetingRoomView | undefined;
  meetings: readonly MeetingView[];
};

/** Assemble the history panel view from the room sync state. */
export function buildHistoryView(input: BuildHistoryViewInput): MeetingHistoryPanelView {
  const { room } = input;
  if (input.isMeetingsPending || input.isRoomPending) {
    return { state: "loading", roomTitle: room?.title || "Meeting room", meetings: [] };
  }
  if (input.isMeetingsError) {
    return {
      state: "error",
      roomTitle: room?.title || "Meeting room",
      meetings: [],
      errorMessage: "Couldn’t load meetings.",
    };
  }
  if (input.meetings.length === 0) {
    return { state: "empty", roomTitle: room?.title || "Meeting room", meetings: [] };
  }
  const rows: MeetingHistoryRowView[] = input.meetings.map((meeting) => ({
    id: meeting.id,
    status: meeting.status,
    startedAtLabel: formatMeetingTime(meeting.startedAt),
    endedAtLabel: formatMeetingTime(meeting.endedAt),
    recordingArtifactId: meeting.recordingArtifactId,
    transcriptionId: meeting.transcriptionId,
    notesArtifactId: meeting.notesArtifactId,
    transcriptionStatus: meeting.transcriptionStatus,
    notesStatus: meeting.notesStatus,
  }));
  return { state: "ready", roomTitle: room?.title || "Meeting room", meetings: rows };
}
