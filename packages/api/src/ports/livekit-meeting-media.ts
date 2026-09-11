import type { ArtifactId, MeetingId, UserId } from "@denser/contracts";

export type LiveKitJoinCredentials = {
  url: string;
  token: string;
  roomName: string;
};

/**
 * LiveKit media plane for Meetings. Production uses livekit-server-sdk;
 * tests/e2e use the stub when LIVEKIT_* is unset.
 */
export type LiveKitMeetingMedia = {
  ensureRoom(roomName: string): Promise<void>;
  deleteRoom(roomName: string): Promise<void>;
  mintParticipantToken(input: {
    roomName: string;
    identity: UserId;
    name: string;
    meetingId: MeetingId;
    meetingRoomArtifactId: ArtifactId;
  }): Promise<LiveKitJoinCredentials>;
};
