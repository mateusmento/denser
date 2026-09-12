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

export type CreateHttpTranscriptionProviderOptions = {
  fetchImpl?: typeof fetch;
  /** Resolve a fetchable URL for the recording blob (e.g. BlobStore.getUrl). */
  resolveAudioUrl?: (storageKey: string) => Promise<string | null | undefined>;
};

/**
 * HTTP TranscriptionProvider → denser media-intelligence (`MEDIA_INTELLIGENCE_URL`).
 * Failures throw so the transcription worker marks the job failed.
 */
export function createHttpTranscriptionProvider(
  baseUrl: string,
  fetchImplOrOptions: typeof fetch | CreateHttpTranscriptionProviderOptions = fetch,
): TranscriptionProvider {
  const options: CreateHttpTranscriptionProviderOptions =
    typeof fetchImplOrOptions === "function"
      ? { fetchImpl: fetchImplOrOptions }
      : fetchImplOrOptions;
  const fetchImpl = options.fetchImpl ?? fetch;
  const root = baseUrl.replace(/\/$/, "");

  return {
    async transcribe(input) {
      let audioUrl: string | undefined;
      if (options.resolveAudioUrl) {
        try {
          audioUrl = (await options.resolveAudioUrl(input.storageKey)) ?? undefined;
        } catch {
          audioUrl = undefined;
        }
      }

      const response = await fetchImpl(`${root}/v1/transcribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storageKey: input.storageKey,
          mimeType: input.mimeType,
          recordingArtifactId: input.recordingArtifactId,
          ...(audioUrl ? { audioUrl } : {}),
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
