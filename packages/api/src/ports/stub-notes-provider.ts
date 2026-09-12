import type { NotesProvider, TipTapDoc, TranscriptionSegment } from "@denser/contracts";

function formatCueLabel(start: number): string {
  const total = Math.floor(Math.max(0, start));
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

function proseFromSegments(segments: readonly TranscriptionSegment[]): string {
  return segments.map((segment) => segment.text.trim()).filter(Boolean).join(" ");
}

function firstCueCite(segments: readonly TranscriptionSegment[]): TipTapDoc["content"] {
  const first = segments[0];
  if (!first) {
    return [{ type: "text", text: "No transcript cues were available." }];
  }
  return [
    { type: "text", text: "Opening cue " },
    {
      type: "timedCue",
      attrs: {
        cueId: first.cueId,
        start: first.start,
        end: first.end,
        label: formatCueLabel(first.start),
      },
    },
    { type: "text", text: `: ${first.text.trim() || "—"}` },
  ];
}

function stubBody(segments: readonly TranscriptionSegment[]): TipTapDoc {
  const prose = proseFromSegments(segments);
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: firstCueCite(segments),
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: prose || "No transcript cues were available." }],
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Key points" }],
      },
      {
        type: "bulletList",
        content: [
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: "Generated from stub Notes provider." }],
              },
            ],
          },
        ],
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Takeaways" }],
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: "Replace with LLM output when the Rust service lands." }],
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Decisions" }],
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: "—" }],
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Actions" }],
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: "—" }],
      },
    ],
  };
}

/** Dev stub: synthesizes Notes body from cue text without calling an LLM. */
export const stubNotesProvider: NotesProvider = {
  async generate({ segments }) {
    return {
      title: "Meeting notes",
      body: stubBody(segments),
    };
  },
};
