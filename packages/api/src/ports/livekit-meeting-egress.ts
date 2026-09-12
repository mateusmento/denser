import type { ArtifactId, MeetingId, UserId } from "@denser/contracts";
import {
  EgressClient,
  EgressStatus,
  EncodedFileOutput,
  EncodedFileType,
  S3Upload,
  type EgressInfo,
} from "livekit-server-sdk";
import { parseS3BlobStoreEnv } from "../domains/attachments/blob-store-env.js";
import * as artifactRepository from "../domains/artifacts/repository.js";
import * as recordingRepository from "../domains/recordings/repository.js";
import type { LiveKitEnv } from "./livekit-meeting-media-env.js";
import type { MeetingEgress, MeetingEgressStartInput } from "./meeting-egress.js";
import { recordingLocationOnHostArtifact } from "./meeting-egress-recording-location.js";

type ActiveEgress = {
  egressId: string;
  storageKey: string;
  audioOnly: boolean;
};

function toHttpLiveKitUrl(url: string): string {
  if (url.startsWith("ws://")) return `http://${url.slice("ws://".length)}`;
  if (url.startsWith("wss://")) return `https://${url.slice("wss://".length)}`;
  return url;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTerminal(status: EgressStatus | undefined): boolean {
  return (
    status === EgressStatus.EGRESS_COMPLETE ||
    status === EgressStatus.EGRESS_FAILED ||
    status === EgressStatus.EGRESS_ABORTED ||
    status === EgressStatus.EGRESS_LIMIT_REACHED
  );
}

/**
 * LiveKit Room Composite egress → S3 object → Recording artifact on the Meeting room.
 * Requires LiveKit keys + S3 blob config + a running LiveKit Egress worker (Compose profile).
 */
export function createLiveKitMeetingEgress(config: LiveKitEnv): MeetingEgress {
  const s3 = parseS3BlobStoreEnv();
  if (!s3?.accessKeyId || !s3.secretAccessKey) {
    throw new Error(
      "LiveKit egress requires S3 credentials (AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY + AWS_BUCKET)",
    );
  }

  const host = toHttpLiveKitUrl(config.url);
  const client = new EgressClient(host, config.apiKey, config.apiSecret);
  const active = new Map<MeetingId, ActiveEgress>();

  return {
    async start(input: MeetingEgressStartInput) {
      if (active.has(input.meetingId)) return;

      const storageKey = `${s3.folder}/meetings/${input.meetingId}.${input.audioOnly ? "ogg" : "mp4"}`;
      const fileOutput = new EncodedFileOutput({
        fileType: input.audioOnly ? EncodedFileType.OGG : EncodedFileType.MP4,
        filepath: storageKey,
        output: {
          case: "s3",
          value: new S3Upload({
            accessKey: s3.accessKeyId!,
            secret: s3.secretAccessKey!,
            region: s3.region,
            bucket: s3.bucket,
            ...(s3.endpoint ? { endpoint: s3.endpoint } : {}),
            forcePathStyle: Boolean(s3.endpoint),
          }),
        },
      });

      const info = await client.startRoomCompositeEgress(
        input.livekitRoomName,
        { file: fileOutput },
        {
          layout: "speaker",
          audioOnly: input.audioOnly,
        },
      );

      if (!info.egressId) {
        throw new Error("LiveKit egress start returned no egressId");
      }
      active.set(input.meetingId, {
        egressId: info.egressId,
        storageKey,
        audioOnly: input.audioOnly,
      });
    },

    async stopAndAttach(input) {
      const session = active.get(input.meetingId);
      if (!session) {
        return { recordingArtifactId: null };
      }
      active.delete(input.meetingId);

      let info: EgressInfo;
      try {
        info = await client.stopEgress(session.egressId);
      } catch (error) {
        // Already finished or unknown — try list.
        const listed = await client.listEgress({ egressId: session.egressId });
        info = listed[0] ?? ({ egressId: session.egressId, status: EgressStatus.EGRESS_FAILED } as EgressInfo);
        if (!listed[0]) {
          console.error("[meeting-egress] stop failed", session.egressId, error);
          return { recordingArtifactId: null };
        }
      }

      for (let i = 0; i < 60 && !isTerminal(info.status); i++) {
        await sleep(1000);
        const listed = await client.listEgress({ egressId: session.egressId });
        if (listed[0]) info = listed[0];
      }

      if (info.status !== EgressStatus.EGRESS_COMPLETE) {
        console.error("[meeting-egress] egress not complete", session.egressId, info.status, info.error);
        return { recordingArtifactId: null };
      }

      const roomArtifact = await artifactRepository.findArtifactById(input.meetingRoomArtifactId);
      if (!roomArtifact) {
        console.error("[meeting-egress] meeting room artifact missing", input.meetingRoomArtifactId);
        return { recordingArtifactId: null };
      }

      const filing = recordingLocationOnHostArtifact({
        id: roomArtifact.id,
        title: roomArtifact.title,
        spaceId: roomArtifact.spaceId,
        rootSpaceId: roomArtifact.rootSpaceId,
      });

      const artifactRow = await artifactRepository.insertRecordingArtifact({
        title: filing.title,
        spaceId: filing.spaceId,
        rootSpaceId: filing.rootSpaceId,
        createdBy: input.hostUserId,
        locationKind: filing.locationKind,
        locationId: filing.locationId,
      });

      const mimeType = session.audioOnly ? "audio/ogg" : "video/mp4";
      const originalFilename = session.audioOnly
        ? `${input.meetingId}.ogg`
        : `${input.meetingId}.mp4`;
      const fileResult = info.fileResults?.[0];
      const byteSize = Number(fileResult?.size ?? 0);

      await recordingRepository.insertRecordingRow({
        artifactId: artifactRow.id,
        storageKey: session.storageKey,
        mimeType,
        originalFilename,
        byteSize,
        recordedAt: new Date(),
        recordedBy: input.hostUserId,
      });

      return { recordingArtifactId: artifactRow.id as ArtifactId };
    },
  };
}
