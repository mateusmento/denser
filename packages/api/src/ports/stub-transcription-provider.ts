import type { TranscriptionProvider } from "@denser/contracts";

/** Dev stub: a couple of fake cues without calling a real ASR service. */
export const stubTranscriptionProvider: TranscriptionProvider = {
  async transcribe() {
    return {
      segments: [
        {
          cueId: "00000000-0000-4000-8000-0000000000a1",
          start: 0,
          end: 1.5,
          text: "Hello from stub transcription.",
        },
        {
          cueId: "00000000-0000-4000-8000-0000000000a2",
          start: 1.5,
          end: 3.2,
          text: "This is a second cue.",
        },
      ],
    };
  },
};
