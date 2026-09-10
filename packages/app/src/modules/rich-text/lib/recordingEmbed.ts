import { Node, mergeAttributes } from "@tiptap/core";

export type RecordingEmbedAttrs = {
  recordingId: string | null;
  src: string | null;
  title: string | null;
  poster: string | null;
};

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    recordingEmbed: {
      insertRecordingEmbed: (attrs: Partial<RecordingEmbedAttrs>) => ReturnType;
    };
  }
}

/** Atom block embed pointing at a Recording artifact (document body association). */
export const RecordingEmbed = Node.create({
  name: "recordingEmbed",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      recordingId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-recording-id"),
        renderHTML: (attributes) => {
          if (!attributes.recordingId) return {};
          return { "data-recording-id": String(attributes.recordingId) };
        },
      },
      src: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-src") ?? element.getAttribute("src"),
        renderHTML: (attributes) => {
          if (!attributes.src) return {};
          return { "data-src": String(attributes.src) };
        },
      },
      title: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-title") ?? element.getAttribute("title"),
        renderHTML: (attributes) => {
          if (!attributes.title) return {};
          return { "data-title": String(attributes.title) };
        },
      },
      poster: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-poster"),
        renderHTML: (attributes) => {
          if (!attributes.poster) return {};
          return { "data-poster": String(attributes.poster) };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="recording-embed"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "recording-embed",
        class: "rt-recording-embed",
      }),
    ];
  },

  addCommands() {
    return {
      insertRecordingEmbed:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: {
              recordingId: attrs.recordingId ?? null,
              src: attrs.src ?? null,
              title: attrs.title ?? null,
              poster: attrs.poster ?? null,
            },
          }),
    };
  },
});
