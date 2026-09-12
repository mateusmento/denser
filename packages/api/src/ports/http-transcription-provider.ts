import { randomUUID } from "node:crypto";
import type { TranscriptionProvider, TranscriptionSegment } from "@denser/contracts";

export type MediaIntelligenceTranscribeResponse = {
  segments: Array<{
    cueId: string;
    start: number;
    end: number;
    text: string;
  }>;
};

/**
 * HTTP TranscriptionProvider → denser media-intelligence (`MEDIA_INTELLIGENCE_URL`).
 * Failures throw so the transcription worker marks the job failed.
 */
export function createHttpTranscriptionProvider(
  baseUrl: string,
  fetchImpl: typeof fetch = fetch,
): TranscriptionProvider {
  const root = baseUrl.replace(/\/$/, "");

  return {
    async transcribe(input) {
      const response = await fetchImpl(`${root}/v1/transcribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storageKey: input.storageKey,
          mimeType: input.mimeType,
          recordingArtifactId: input.recordingArtifactId,
        }),
      });
      if (!response.ok) {
        const body = await response.text().catch(() => "");
        throw new Error(`media-intelligence transcribe failed (${response.status}): ${body}`);
      }
      const payload = (await response.json()) as MediaIntelligenceTranscribeResponse;
      const segments: TranscriptionSegment[] = (payload.segments ?? []).map((segment) => ({
        cueId: segment.cueId || randomUUID(),
        start: segment.start,
        end: segment.end,
        text: segment.text,
      }));
      return { segments };
    },
  };
}
