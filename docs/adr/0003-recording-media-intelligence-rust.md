# Recording media intelligence: Rust service (whisper-rs + LLM rewrite)

Recording **transcription** (timed cues) and later **rewrite** (cleaner prose, meeting notes, summaries) run in one **Rust media-intelligence service**, not in Python/C++ workers or paid ASR SaaS. Automatic speech recognition uses **whisper-rs** (whisper.cpp). LiveKit remains the realtime WebRTC plane and may do its own live STT for meetings; that path is separate from on-demand Recording transcription.

## Context

Denser Recordings need on-demand ASR with timed cues (Q15), with a future LLM polish step for notes/summaries. Alternatives were paid APIs (OpenAI Whisper, Deepgram, AssemblyAI), Python (faster-whisper), or embedding ASR in the Node API. We also already locked **LiveKit** for meeting A/V, which can stream STT for live rooms.

## Decision

1. **ASR (raw transcription)** — Self-hosted **whisper-rs** producing timed segments (`start` / `end` / `text`) bound to the Recording. On demand only; never auto on capture.
2. **Rewrite (separate product capability)** — LLM post-process of those cues (and related context) into cleaner prose, meeting notes, and summaries. Same service hosts this; it is not the same domain object as raw transcription.
3. **One Rust service** — Critical low-level / AI media work concentrates in Rust. The Node API keeps the existing ports (`EnqueueTranscriptionJob`, `TranscriptionProvider` today; rewrite as a later port) and calls the service over an internal boundary.
4. **Not locked** — AssemblyAI / Deepgram / OpenAI as default providers. Optional adapters may exist later; they are not the product SoT.
5. **LiveKit** — Self-hosted SFU for meetings. LiveKit Agents/STT may be used for **realtime** room transcription; it does **not** replace the Recording media-intelligence service for stored-blob, on-demand cues + rewrite.

## Considered options

| Option | Why not default |
| --- | --- |
| Paid ASR (Whisper API, Deepgram, AssemblyAI) | Cost / no-paid constraint for this product |
| Python faster-whisper | Rejected for denser’s preference: Rust for critical AI/low-level |
| LiveKit-only STT | Oriented to live rooms; poor fit as the only path for offline Recording blobs |
| ASR + rewrite in one opaque step | Would block cue seek and make rewrite optional/replaceable |

## Consequences

- Implement a real `TranscriptionProvider` adapter that invokes the Rust service (replace the in-process stub when ready).
- Add a distinct rewrite/notes API later without changing cue storage.
- Meeting live captions (LiveKit) and Recording transcripts (whisper-rs) can coexist with different UX and storage.
