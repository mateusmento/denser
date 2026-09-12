import type { ArtifactId, MeetingId, UserId } from "@denser/contracts";

export type MeetingEgressStartInput = {
  meetingId: MeetingId;
  livekitRoomName: string;
  /** Prefer audio-only when transcribe without full video record. */
  audioOnly: boolean;
};

export type MeetingEgressFinalizeResult = {
  /** Null when egress was not started or produced nothing (stub / no LiveKit). */
  recordingArtifactId: ArtifactId | null;
};

/**
 * LiveKit egress (or equivalent) for Meeting capture.
 * Stub returns null Recording until real egress is configured.
 */
export type MeetingEgress = {
  start(input: MeetingEgressStartInput): Promise<void>;
  stopAndAttach(input: {
    meetingId: MeetingId;
    livekitRoomName: string;
    hostUserId: UserId;
    meetingRoomArtifactId: ArtifactId;
  }): Promise<MeetingEgressFinalizeResult>;
};
