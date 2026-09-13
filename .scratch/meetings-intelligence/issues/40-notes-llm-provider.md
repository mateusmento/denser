# 40 — Notes LLM provider (media-intelligence)

**Epic:** W2 / W4 dogfood  
**Chunk:** Notes  
**Layer:** rust ∥ api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md) · [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md)  
**Status:** done  
**Blocked by:** 17 · 33  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Replace in-process stub Notes with HTTP to media-intelligence when `MEDIA_INTELLIGENCE_URL` is set. Rust exposes `POST /v1/notes` that:

1. Calls an OpenAI-compatible chat API when `NOTES_LLM_BASE_URL` (+ optional key/model) is set → TipTap body (prose + key points / takeaways / decisions / actions + timed-cue cites).
2. Otherwise returns an **extractive** TipTap template from cues (still better than “stub LLM” copy).

Node keeps stub when media URL unset (CI).

**Owns:** `/v1/notes`, `httpNotesProvider`, port wiring, env/docs.

**Must not touch:** captions-as-SoT; RAG.

## Deliverable

- [x] Rust `POST /v1/notes` + health hint for LLM configured
- [x] Node `createHttpNotesProvider` when `MEDIA_INTELLIGENCE_URL` set
- [x] `.env.example` + media-intelligence README for `NOTES_LLM_*`
- [x] Tests: HTTP provider mapping; extractive path without LLM

## Done when

With media-intelligence up, Notes jobs no longer say “Generated from stub Notes provider.” With Ollama/OpenAI-compatible URL set, notes are LLM-shaped.
