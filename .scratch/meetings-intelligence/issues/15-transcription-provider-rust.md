# 15 — TranscriptionProvider → Rust (replace stub)

**Epic:** W2 — Intelligence core  
**Chunk:** ASR  
**Layer:** api  
**Domain:** [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md)  
**Status:** open  
**Blocked by:** 12 · 14  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

Real TranscriptionProvider adapter calling Rust service; keep stub behind env for CI/dev without models.

**Owns:** Provider wiring + config.

**Must not touch:** UI.

## API (backend)

- [ ] HTTP/client adapter
- [ ] Env switch stub vs real
- [ ] Failure → mark Transcription failed

## App (frontend)

_N/A_
