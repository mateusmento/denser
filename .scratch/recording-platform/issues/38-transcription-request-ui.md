# 38 — Recording view: request transcript UI

**Epic:** G — Transcription  
**Chunk:** G1 UI  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 36 · 29  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Request button + loading/empty/error/ready states in Recording shell transcript slot.

**Owns:** Transcript panel container states.

**Must not touch:** Cue seek (39) if not ready — can show plain text first.

## API (backend)

_N/A_

## App (frontend)

- [x] Request CTA
- [x] Pending/ready/failed UX
- [x] Only if can open
## PR

- [ ] Branch + PR when started
