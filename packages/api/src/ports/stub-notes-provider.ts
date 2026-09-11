import type { NotesProvider, TipTapDoc, TranscriptionSegment } from "@denser/contracts";

function proseFromSegments(segments: readonly TranscriptionSegment[]): string {
  return segments.map((segment) => segment.text.trim()).filter(Boolean).join(" ");
}

function stubBody(prose: string): TipTapDoc {
  return {
    type: "doc",
    content: [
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
    const prose = proseFromSegments(segments);
    return {
      title: "Meeting notes",
      body: stubBody(prose),
    };
  },
};
