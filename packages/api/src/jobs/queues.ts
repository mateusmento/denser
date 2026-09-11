/** Queue names owned by the denser API job plane (pg-boss). */
export const TRANSCRIPTION_QUEUE = "transcription" as const;

export type TranscriptionJobPayload = {
  recordingArtifactId: string;
};
