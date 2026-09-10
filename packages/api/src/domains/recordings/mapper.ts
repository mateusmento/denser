import type { RecordingView } from "@denser/contracts";
import type { artifact } from "../../db/schema/artifact.js";
import { toArtifactSummary } from "../artifacts/mapper.js";
import type { RecordingRow } from "./repository.js";

function toIso(value: Date): string {
  return value.toISOString();
}

export function toRecordingView(
  artifactRow: typeof artifact.$inferSelect,
  recordingRow: RecordingRow,
  url: string,
  thumbnailUrl: string | null = null,
): RecordingView {
  return {
    ...toArtifactSummary(artifactRow),
    mimeType: recordingRow.mimeType,
    originalFilename: recordingRow.originalFilename,
    byteSize: recordingRow.byteSize,
    recordedAt: toIso(recordingRow.recordedAt),
    recordedBy: recordingRow.recordedBy,
    url,
    thumbnailUrl,
  };
}
