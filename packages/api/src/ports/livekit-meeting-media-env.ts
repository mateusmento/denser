import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import type { LiveKitMeetingMedia } from "./livekit-meeting-media.js";

export type LiveKitEnv = {
  url: string;
  apiKey: string;
  apiSecret: string;
};

export function readLiveKitEnv(env: NodeJS.ProcessEnv = process.env): LiveKitEnv | null {
  const url = env.LIVEKIT_URL?.trim();
  const apiKey = env.LIVEKIT_API_KEY?.trim();
  const apiSecret = env.LIVEKIT_API_SECRET?.trim();
  if (!url || !apiKey || !apiSecret) return null;
  return { url, apiKey, apiSecret };
}

/** Production LiveKit SFU adapter. */
export function createLiveKitMeetingMedia(config: LiveKitEnv): LiveKitMeetingMedia {
  const rooms = new RoomServiceClient(config.url, config.apiKey, config.apiSecret);

  return {
    async ensureRoom(roomName) {
      try {
        await rooms.createRoom({ name: roomName, emptyTimeout: 60 * 10 });
      } catch (error) {
        // Idempotent if the room already exists.
        const message = error instanceof Error ? error.message : String(error);
        if (!/already exists|conflict/i.test(message)) throw error;
      }
    },
    async deleteRoom(roomName) {
      try {
        await rooms.deleteRoom(roomName);
      } catch {
        // Room may already be gone after empty timeout.
      }
    },
    async mintParticipantToken(input) {
      const token = new AccessToken(config.apiKey, config.apiSecret, {
        identity: input.identity,
        name: input.name,
        metadata: JSON.stringify({
          meetingId: input.meetingId,
          meetingRoomArtifactId: input.meetingRoomArtifactId,
        }),
      });
      token.addGrant({
        roomJoin: true,
        room: input.roomName,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
      });
      return {
        url: config.url,
        token: await token.toJwt(),
        roomName: input.roomName,
      };
    },
  };
}

/** Stub for local/e2e when LiveKit is not configured. */
export function createStubLiveKitMeetingMedia(): LiveKitMeetingMedia {
  return {
    async ensureRoom() {
      return;
    },
    async deleteRoom() {
      return;
    },
    async mintParticipantToken(input) {
      return {
        url: "ws://localhost:7880",
        token: `stub-token:${input.roomName}:${input.identity}`,
        roomName: input.roomName,
      };
    },
  };
}

export function createLiveKitMeetingMediaFromEnv(
  env: NodeJS.ProcessEnv = process.env,
): LiveKitMeetingMedia {
  const config = readLiveKitEnv(env);
  return config ? createLiveKitMeetingMedia(config) : createStubLiveKitMeetingMedia();
}
