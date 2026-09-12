# 31 — Real whisper-rs ASR (replace stub cues)

**Epic:** W4 — Ops depth (real media plane)  
**Chunk:** ASR  
**Layer:** rust  
**Domain:** [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md) · [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** done  
**Blocked by:** 14 · 15  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md) · [CURRENT.md](../CURRENT.md)

## Agent skills

- API/Rust: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

Turn `packages/media-intelligence` from stub segments into **whisper-rs** when `WHISPER_MODEL_PATH` (+ Cargo `whisper` feature) is set. Keep stub as default for CI.

**Owns:** model download/runbook, feature-gated whisper path, fetch audio from storage key, emit real timed cues + stable `cueId`s.

**Must not touch:** LiveKit compose (30); egress (32); Notes LLM (still stub OK).

## Deliverable

- [x] `whisper` feature wires whisper-rs; stub remains default binary path
- [x] README: obtain ggml model, set `WHISPER_MODEL_PATH`, run service
- [x] Transcribe endpoint returns cues derived from audio (not hardcoded hello stubs) when model present
- [x] Node `MEDIA_INTELLIGENCE_URL` path still works unchanged (forwards optional `audioUrl` via BlobStore.getUrl)

## Done when

Recording with audio → enqueue transcription → worker → media-intelligence → `Transcription` status `ready` with real-ish segments (model-dependent quality OK).

**Verified:** `--features whisper` + `ggml-tiny.en.bin` returned timed cue text from local WAV (`file://` storageKey).
