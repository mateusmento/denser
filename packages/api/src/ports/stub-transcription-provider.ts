import type { TranscriptionProvider } from "@denser/contracts";

/** Dev stub: a couple of fake cues without calling a real ASR service. */
export const stubTranscriptionProvider: TranscriptionProvider = {
  async transcribe() {
    return {
      segments: [
        { start: 0, end: 1.5, text: "Hello from stub transcription." },
        { start: 1.5, end: 3.2, text: "This is a second cue." },
      ],
    };
  },
};
