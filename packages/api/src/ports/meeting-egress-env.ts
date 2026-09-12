import type { MeetingEgress } from "./meeting-egress.js";

/** No-op egress when LiveKit egress is not configured. */
export const stubMeetingEgress: MeetingEgress = {
  async start() {
    return;
  },
  async stopAndAttach() {
    return { recordingArtifactId: null };
  },
};

export function createMeetingEgressFromEnv(
  env: NodeJS.ProcessEnv = process.env,
): MeetingEgress {
  // Real LiveKit egress lands when LIVEKIT_* + egress templates are configured.
  if (!env.LIVEKIT_URL?.trim()) return stubMeetingEgress;
  // Until composite egress is implemented, keep the stub even with LiveKit A/V.
  return stubMeetingEgress;
}
