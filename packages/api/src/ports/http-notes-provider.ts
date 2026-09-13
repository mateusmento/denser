import type { NotesProvider, TipTapDoc, TranscriptionSegment } from "@denser/contracts";

export type MediaIntelligenceNotesResponse = {
  title: string;
  body: TipTapDoc;
};

export type CreateHttpNotesProviderOptions = {
  fetchImpl?: typeof fetch;
};

/**
 * HTTP NotesProvider → denser media-intelligence (`MEDIA_INTELLIGENCE_URL` + `/v1/notes`).
 */
export function createHttpNotesProvider(
  baseUrl: string,
  options: CreateHttpNotesProviderOptions = {},
): NotesProvider {
  const fetchImpl = options.fetchImpl ?? fetch;
  const root = baseUrl.replace(/\/$/, "");

  return {
    async generate(input) {
      const response = await fetchImpl(`${root}/v1/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcriptionId: input.transcriptionId,
          segments: input.segments.map((segment: TranscriptionSegment) => ({
            cueId: segment.cueId,
            start: segment.start,
            end: segment.end,
            text: segment.text,
          })),
        }),
      });
      if (!response.ok) {
        const body = await response.text().catch(() => "");
        throw new Error(`media-intelligence notes failed (${response.status}): ${body}`);
      }
      const payload = (await response.json()) as MediaIntelligenceNotesResponse;
      if (!payload?.body || payload.body.type !== "doc") {
        throw new Error("media-intelligence notes response missing TipTap doc body");
      }
      return {
        title: payload.title?.trim() || "Meeting notes",
        body: payload.body,
      };
    },
  };
}
