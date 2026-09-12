export type RecordingNotesPanelView = {
  state: "loading" | "idle" | "pending" | "ready" | "failed" | "error";
  /** Transcript must be ready before Generate is enabled. */
  canGenerate: boolean;
  generating: boolean;
  notesArtifactId: string | null;
  title: string | null;
  errorMessage?: string;
};
