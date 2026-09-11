# 36 — Transcription on-demand enqueue + status API

**Epic:** G — Transcription  
**Chunk:** G0 pipeline  
**Layer:** api  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 35  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

API to request transcription and poll/get status. On demand only (Q15).

**Owns:** Enqueue endpoint + status read.

**Must not touch:** Provider integration body (37) beyond port stub.

**Follow-on:** Production enqueue = **pg-boss** on Postgres ([ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md)); current in-process adapter is temporary.

## API (backend)

- [x] POST request transcript
- [x] GET status/segments
- [x] Idempotent if pending
- [x] Authz can open

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
