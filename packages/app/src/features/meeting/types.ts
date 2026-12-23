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
  /** People already in the call; the lobby never shows anyone waiting. */
  attendees: readonly MeetingLobbyAttendeeView[];
  /** Local camera preview stream for the pre-join check, if available. */
  previewStream?: MediaStream | null;
  /** Primary CTA busy state. */
  acting: boolean;
  /** Host of the room. */
  canManageAttendees: boolean;
  /** Attendee currently being admitted/rejected, if any. */
  actingAttendeeId?: string | null;
  /** Name chip text for the local preview ("Mateus (you)"). */
  previewName: string;
  /** A capture is running (live meeting, falling back to the room). */
  recordingActive: boolean;
  /** A transcript is being generated (live meeting, falling back to the room). */
  transcribing: boolean;
  errorMessage?: string;
};
