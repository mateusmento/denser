import type { MeetingAttendeeView, MeetingJoinPolicy } from "@denser/contracts";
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
  /** The current user's own attendee row for the live meeting, if any. */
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
