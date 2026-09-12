import { Node, mergeAttributes } from "@tiptap/core";

export type TimedCueAttrs = {
  cueId: string | null;
  /** Seconds from media start (optional cached seek target). */
  start: number | null;
  end: number | null;
  /** Short cite label (e.g. "0:12"); falls back to formatted start. */
  label: string | null;
};

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    timedCue: {
      insertTimedCue: (attrs: Partial<TimedCueAttrs>) => ReturnType;
    };
  }
}

function parseOptionalNumber(value: string | null): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Inline cite node linking Notes prose to a Transcription cue. */
export const TimedCue = Node.create({
  name: "timedCue",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      cueId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-cue-id"),
        renderHTML: (attributes) => {
          if (!attributes.cueId) return {};
          return { "data-cue-id": String(attributes.cueId) };
        },
      },
      start: {
        default: null,
        parseHTML: (element) => parseOptionalNumber(element.getAttribute("data-start")),
        renderHTML: (attributes) => {
          if (attributes.start == null) return {};
          return { "data-start": String(attributes.start) };
        },
      },
      end: {
        default: null,
        parseHTML: (element) => parseOptionalNumber(element.getAttribute("data-end")),
        renderHTML: (attributes) => {
          if (attributes.end == null) return {};
          return { "data-end": String(attributes.end) };
        },
      },
      label: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-label"),
        renderHTML: (attributes) => {
          if (!attributes.label) return {};
          return { "data-label": String(attributes.label) };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-type="timed-cue"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "timed-cue",
        class: "rt-timed-cue",
      }),
    ];
  },

  addCommands() {
    return {
      insertTimedCue:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: {
              cueId: attrs.cueId ?? null,
              start: attrs.start ?? null,
              end: attrs.end ?? null,
              label: attrs.label ?? null,
            },
          }),
    };
  },
});
