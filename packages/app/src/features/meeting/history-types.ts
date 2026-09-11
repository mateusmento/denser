export type MeetingHistoryRowView = {
  id: string;
  status: "scheduled" | "live" | "ended" | "cancelled";
  startedAtLabel: string | null;
  endedAtLabel: string | null;
  /** Placeholder until W3 fills links. */
  hasRecording: boolean;
  hasTranscription: boolean;
  hasNotes: boolean;
};

export type MeetingHistoryPanelView = {
  state: "loading" | "empty" | "ready" | "error";
  roomTitle: string;
  meetings: readonly MeetingHistoryRowView[];
  errorMessage?: string;
};
