import {
  type ReactionAggregateDto,
  type RecordingTranscription,
  type RecordingView,
  type TranscriptionSegment,
  type TranscriptionStatus,
  type TranscriptionView,
  TranscriptionSegment as TranscriptionSegmentSchema,
} from "@denser/contracts";
import type { artifact } from "../../db/schema/artifact.js";
import type { TranscriptionRow } from "../../db/schema/transcription.js";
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

export function transcriptionEmbedFromRow(
  row: TranscriptionRow | null | undefined,
): RecordingTranscription {
  if (!row) return { status: "none", segments: [] };
  return toRecordingTranscription(row.status, row.segments);
}

export function toTranscriptionView(row: TranscriptionRow): TranscriptionView {
  return {
    id: row.id,
    status: row.status,
    source: row.source ?? null,
    segments: toTranscriptionSegments(row.segments),
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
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
  transcriptionRow: TranscriptionRow | null | undefined = undefined,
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
    transcriptionId: recordingRow.transcriptionId ?? null,
    transcription: transcriptionEmbedFromRow(transcriptionRow),
    reactions: [...reactions],
  };
}
