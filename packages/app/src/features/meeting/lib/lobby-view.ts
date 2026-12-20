import type { MeetingAttendeeView, MeetingJoinPolicy, MeetingRoomView } from "@denser/contracts";
import type { MeetingLobbyAttendeeView, MeetingLobbyPhase } from "../types.js";

/**
 * Map server attendees to the lobby chips. Left attendees are dropped;
 * a missing display name falls back to "Participant".
 */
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

/** Flip a room’s join policy: open <-> knock. */
export function toggleJoinPolicy(joinPolicy: MeetingJoinPolicy): MeetingJoinPolicy {
  return joinPolicy === "knock" ? "open" : "knock";
}

/**
 * Whether the "Knock to join" switch renders checked for a join policy.
 * The control binds `:checked` to this — it must compare against the
 * string "knock", not a bare identifier (which is always undefined and
 * leaves the switch looking off even when knock is on).
 */
export function isJoinPolicyKnock(joinPolicy: MeetingJoinPolicy): boolean {
  return joinPolicy === "knock";
}

/** Lobby copy for a join policy — matches MeetingLobbyPanel’s subtitle. */
export function joinPolicyLabel(joinPolicy: MeetingJoinPolicy): string {
  return joinPolicy === "knock" ? "Private meeting · knock to enter" : "Open meeting";
}

/**
 * Exact payload for `patchMeetingRoom` when only the join policy changes.
 * The room version is the optimistic-concurrency guard: a stale version
 * is rejected by the server and the container rolls the room back.
 */
export function buildJoinPolicyPatchInput(
  version: number,
  joinPolicy: MeetingJoinPolicy,
): { joinPolicy: MeetingJoinPolicy; version: number } {
  return { joinPolicy, version };
}

/** Optimistic room update for a join-policy change (replaced by the server’s room on success). */
export function applyJoinPolicy(
  room: MeetingRoomView,
  joinPolicy: MeetingJoinPolicy,
): MeetingRoomView {
  return { ...room, joinPolicy };
}
