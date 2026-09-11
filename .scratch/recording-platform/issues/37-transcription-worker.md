# 37 — Transcription worker / provider

**Epic:** G — Transcription  
**Chunk:** G0 pipeline  
**Layer:** api  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 36  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Worker consumes jobs; provider port (real or stub) writes segments; marks ready/failed.

**Owns:** Job runner + provider adapter + port.

**Must not touch:** UI; auto-enqueue on capture.

**Follow-on (locked, not this ticket):** Replace stub with adapter to Rust media-intelligence (**whisper-rs**). Durable enqueue via **Postgres + pg-boss** ([ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md)). Same Rust service later hosts LLM rewrite — [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md).

## API (backend)

- [x] Port TranscriptionProvider
- [x] Worker updates segments
- [x] Failure path
- [x] Stub provider for dev (production SoT = whisper-rs)

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
