export type MeetingInCallLayoutMode = "speaker" | "grid";

export type MeetingInCallTileView = {
  id: string;
  name: string;
  isLocal: boolean;
  cameraOn: boolean;
  micOn: boolean;
  screenSharing: boolean;
  speaking: boolean;
  pinned: boolean;
  /** Optional object URL / MediaStream for Storybook or LiveKit attach. */
  videoStream?: MediaStream | null;
};

export type MeetingInCallPhase = "connecting" | "connected" | "reconnecting" | "error";

export type MeetingInCallAttendeeView = {
  id: string;
  name: string;
  admitted: boolean;
  waiting: boolean;
};

export type MeetingInCallPeopleView = {
  attendees: readonly MeetingInCallAttendeeView[];
  canManageAttendees: boolean;
  actingAttendeeId?: string | null;
};

export type MeetingInCallPanelView = {
  phase: MeetingInCallPhase;
  roomTitle: string;
  layoutMode: MeetingInCallLayoutMode;
  tiles: readonly MeetingInCallTileView[];
  cameraOn: boolean;
  micOn: boolean;
  screenSharing: boolean;
  /** Host may end the Meeting for everyone. */
  canEnd: boolean;
  acting: boolean;
  attendees: readonly MeetingInCallAttendeeView[];
  canManageAttendees: boolean;
  actingAttendeeId?: string | null;
  /** Session egress / record_session active (minimal indicator). */
  recordingActive?: boolean;
  /** Optional live captions strip (not Transcription SoT). */
  liveCaptionsEnabled?: boolean;
  liveCaptionText?: string | null;
  errorMessage?: string;
};
