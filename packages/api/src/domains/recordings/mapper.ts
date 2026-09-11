import {
  type ReactionAggregateDto,
  type RecordingTranscription,
  type RecordingView,
  type TranscriptionSegment,
  type TranscriptionStatus,
  TranscriptionSegment as TranscriptionSegmentSchema,
} from "@denser/contracts";
import type { artifact } from "../../db/schema/artifact.js";
import { toArtifactSummary } from "../artifacts/mapper.js";
import type { RecordingRow } from "./repository.js";

function toIso(value: Date): string {
  return value.toISOString();
}

/** Normalize jsonb segments from storage; drop malformed rows. */
export function toTranscriptionSegments(value: unknown): TranscriptionSegment[] {
  if (!Array.isArray(value)) return [];
  const segments: TranscriptionSegment[] = [];
  for (const item of value) {
    const parsed = TranscriptionSegmentSchema.safeParse(item);
    if (parsed.success) segments.push(parsed.data);
  }
  return segments;
}

export function toRecordingTranscription(
  status: TranscriptionStatus,
  segments: unknown,
): RecordingTranscription {
  return {
    status,
    segments: toTranscriptionSegments(segments),
  };
}

/**
 * Anonymous public share: expose cues only when transcription is ready.
 * Pending / failed / none keep status for chrome but no segments.
 */
export function toPublicRecordingTranscription(
  status: TranscriptionStatus,
  segments: unknown,
): RecordingTranscription {
  if (status !== "ready") {
    return { status, segments: [] };
  }
  return toRecordingTranscription(status, segments);
}

export function toRecordingView(
  artifactRow: typeof artifact.$inferSelect,
  recordingRow: RecordingRow,
  url: string,
  thumbnailUrl: string | null = null,
  reactions: readonly ReactionAggregateDto[] = [],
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
    transcription: toRecordingTranscription(
      recordingRow.transcriptionStatus,
      recordingRow.transcriptionSegments,
    ),
    reactions: [...reactions],
  };
}
