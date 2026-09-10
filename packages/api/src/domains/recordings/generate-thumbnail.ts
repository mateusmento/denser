import type { ArtifactId } from "@denser/contracts";
import { getPort } from "../../ports/container.js";
import { extractFirstFrameJpeg } from "./extract-first-frame.js";
import * as recordingRepository from "./repository.js";
import { recordingThumbnailStorageKey } from "./thumbnail-key.js";

/**
 * After Recording media exists: sync first-frame JPEG → blob store → row key.
 * Best-effort — missing ffmpeg / read/put leaves thumbnail null.
 */
export async function generateRecordingThumbnail(artifactId: ArtifactId): Promise<string | null> {
  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactId);
  if (!recordingRow) return null;
  if (recordingRow.thumbnailStorageKey) return recordingRow.thumbnailStorageKey;
  if (!recordingRow.mimeType.startsWith("video/")) return null;

  const blobStore = getPort("blobStore");
  if (!blobStore.readObject || !blobStore.putObject) return null;

  try {
    const videoBytes = await blobStore.readObject(recordingRow.storageKey);
    const jpeg = await extractFirstFrameJpeg(videoBytes);
    if (!jpeg) return null;

    const thumbKey = recordingThumbnailStorageKey(recordingRow.storageKey);
    await blobStore.putObject(thumbKey, jpeg, "image/jpeg");
    await recordingRepository.setRecordingThumbnailStorageKey(artifactId, thumbKey);
    return thumbKey;
  } catch {
    return null;
  }
}
