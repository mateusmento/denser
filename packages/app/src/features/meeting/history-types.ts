export type MeetingHistoryRowView = {
  id: string;
  status: "scheduled" | "live" | "ended" | "cancelled";
  startedAtLabel: string | null;
  endedAtLabel: string | null;
  recordingArtifactId: string | null;
  transcriptionId: string | null;
  notesArtifactId: string | null;
  transcriptionStatus: "none" | "pending" | "ready" | "failed";
  notesStatus: "none" | "pending" | "ready" | "failed";
};

export type MeetingHistoryPanelView = {
  state: "loading" | "empty" | "ready" | "error";
  roomTitle: string;
  meetings: readonly MeetingHistoryRowView[];
  errorMessage?: string;
};
