export type MeetingLobbyPhase =
  | "loading"
  | "idle_host"
  | "idle_guest"
  | "live_open"
  | "live_knock"
  | "waiting_admit"
  | "error";

export type MeetingLobbyAttendeeView = {
  id: string;
  name: string;
  admitted: boolean;
};

export type MeetingLobbyPanelView = {
  phase: MeetingLobbyPhase;
  roomTitle: string;
  joinPolicy: "open" | "knock";
  cameraOn: boolean;
  micOn: boolean;
  attendees: readonly MeetingLobbyAttendeeView[];
  /** Primary CTA busy state. */
  acting: boolean;
  /** Hosts can admit waiting attendees from the lobby. */
  canManageAttendees: boolean;
  /** Attendee currently being admitted/rejected, if any. */
  actingAttendeeId?: string | null;
  errorMessage?: string;
};
