import type { TranscriptionStatus } from "@denser/contracts";

export type TranscriptionAuthzAction = "view_private" | "enqueue" | "view_public_segments";

/**
 * Recording transcription authz (issue 40 / P4).
 * Private GET/POST still go through session + requireArtifactAccess;
 * this encodes the product matrix for tests and UI gating.
 */
export function allowTranscriptionAction(input: {
  action: TranscriptionAuthzAction;
  isAuthenticated: boolean;
  canOpenRecording: boolean;
  transcriptionStatus?: TranscriptionStatus;
}): boolean {
  switch (input.action) {
    case "view_private":
    case "enqueue":
      return input.isAuthenticated && input.canOpenRecording;
    case "view_public_segments":
      return input.transcriptionStatus === "ready";
  }
}
