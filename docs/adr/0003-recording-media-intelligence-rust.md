# Recording media intelligence: Rust service (whisper-rs + LLM rewrite)

Recording **transcription** (timed cues) and later **rewrite** (cleaner prose, meeting notes, summaries) run in one **Rust media-intelligence service**, not in Python/C++ workers or paid ASR SaaS. Automatic speech recognition uses **whisper-rs** (whisper.cpp). LiveKit remains the realtime WebRTC plane and may do its own live STT for meetings; that path is separate from on-demand Recording transcription.

## Context

Denser Recordings need on-demand ASR with timed cues (Q15), with a future LLM polish step for notes/summaries. Alternatives were paid APIs (OpenAI Whisper, Deepgram, AssemblyAI), Python (faster-whisper), or embedding ASR in the Node API. We also already locked **LiveKit** for meeting A/V, which can stream STT for live rooms.

## Decision

1. **ASR (raw transcription)** — Self-hosted **whisper-rs** producing timed segments with stable **`cueId`** on a first-class **Transcription** domain entity ([NOTES-TRANSCRIPTION-MEETINGS.md](../NOTES-TRANSCRIPTION-MEETINGS.md)). On demand for Recordings; Meeting path uses pre/during capture toggles.
2. **Notes (separate product)** — Document + Notes document type; LLM over Transcription (not RAG in v1). Same Rust service may host the LLM later; Notes are not cues.
3. **One Rust service** — Critical low-level / AI media work concentrates in Rust. Node keeps ports (`EnqueueTranscriptionJob`, `TranscriptionProvider`, later Notes provider) and calls the service over an internal boundary.
4. **Job queue** — Durable enqueue uses **Postgres + pg-boss** — [ADR 0004](./0004-transcription-jobs-pg-boss.md).
5. **Not locked** — AssemblyAI / Deepgram / OpenAI as default providers; LiveKit captions as Transcription SoT.
6. **LiveKit** — Self-hosted SFU for meetings. Live captions may power **live UX**; finished cues for Notes prefer whisper-rs when audio/Recording exists.

## Considered options

| Option | Why not default |
| --- | --- |
| Paid ASR (Whisper API, Deepgram, AssemblyAI) | Cost / no-paid constraint for this product |
| Python faster-whisper | Rejected for denser’s preference: Rust for critical AI/low-level |
| LiveKit-only STT | Oriented to live rooms; poor fit as the only path for offline Recording blobs |
| ASR + rewrite in one opaque step | Would block cue seek and make rewrite optional/replaceable |

## Consequences

- Implement a real `TranscriptionProvider` adapter that invokes the Rust service (replace the in-process stub when ready).
- Wire `EnqueueTranscriptionJob` to pg-boss ([ADR 0004](./0004-transcription-jobs-pg-boss.md)) before relying on production ASR.
- Add a distinct rewrite/notes API later without changing cue storage.
- Meeting live captions (LiveKit) and Recording transcripts (whisper-rs) can coexist with different UX and storage.
