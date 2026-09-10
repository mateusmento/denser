# 35 — Transcription storage model

**Epic:** G — Transcription  
**Chunk:** G0 pipeline  
**Layer:** api  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 14  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Persist transcription status + segments (cues) on Recording. No auto-run on create.

**Owns:** Schema + contracts for transcription.

**Must not touch:** Worker (37); UI (38).

## API (backend)

- [x] Status enum (none/pending/ready/failed)
- [x] Segments with start/end/text
- [x] Contracts

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
