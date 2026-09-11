/** Queue names owned by the denser API job plane (pg-boss). */
export const TRANSCRIPTION_QUEUE = "transcription" as const;
export const NOTES_QUEUE = "notes-generate" as const;

export type TranscriptionJobPayload = {
  recordingArtifactId: string;
};

export type NotesJobPayload = {
  transcriptionId: string;
  hostArtifactId: string;
  notesArtifactId?: string;
};
