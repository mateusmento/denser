import type { MeetingEgress } from "./meeting-egress.js";
import { readLiveKitEnv } from "./livekit-meeting-media-env.js";
import { createLiveKitMeetingEgress } from "./livekit-meeting-egress.js";
import { parseS3BlobStoreEnv } from "../domains/attachments/blob-store-env.js";

/** No-op egress when LiveKit egress is not configured. */
export const stubMeetingEgress: MeetingEgress = {
  async start() {
    return;
  },
  async stopAndAttach() {
    return { recordingArtifactId: null };
  },
};

/**
 * Real LiveKit Room Composite egress when:
 * - LIVEKIT_URL + API key/secret set
 * - LIVEKIT_EGRESS=1 (or true)
 * - S3 blob credentials present (egress uploads there)
 *
 * Also requires a running LiveKit Egress worker + Redis (see `pnpm media:up` / docs).
 */
export function createMeetingEgressFromEnv(
  env: NodeJS.ProcessEnv = process.env,
): MeetingEgress {
  const livekit = readLiveKitEnv(env);
  const enabled = /^(1|true|yes)$/i.test(env.LIVEKIT_EGRESS?.trim() ?? "");
  if (!livekit || !enabled) return stubMeetingEgress;

  const s3 = parseS3BlobStoreEnv(env);
  if (!s3?.accessKeyId || !s3.secretAccessKey || !s3.bucket) {
    console.warn(
      "[meeting-egress] LIVEKIT_EGRESS set but S3 credentials missing — using stub",
    );
    return stubMeetingEgress;
  }

  try {
    return createLiveKitMeetingEgress(livekit);
  } catch (error) {
    console.warn("[meeting-egress] failed to create LiveKit adapter — using stub", error);
    return stubMeetingEgress;
  }
}
