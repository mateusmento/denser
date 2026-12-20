import type {
  MeetingAttendeeView,
  MeetingJoinPolicy,
  MeetingRoomView,
  MeetingView,
} from "@denser/contracts";
import type { MeetingInCallAttendeeView } from "../incall-types.js";
import type { MeetingLobbyAttendeeView, MeetingLobbyPhase } from "../types.js";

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

