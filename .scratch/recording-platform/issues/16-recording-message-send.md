# 16 — Message send with recording-ref

**Epic:** C — Recording artifact  
**Chunk:** C0 scaffold  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 15  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

API + composer path: create Recording located on conversation, attach recording-ref on message. Dialog open later (E28).

**Owns:** Post message with recording-ref; minimal composer wiring (may still use capture blob → Recording create).

**Must not touch:** Full capture cutover polish (19) if split; Files grid (D24).

## API (backend)

- [x] Create Recording locationKind=artifact locationId=conversation
- [x] Attach ref on message
- [x] DTO includes recording summary for tile

## App (frontend)

- [x] Composer can send recording-ref
- [x] Timeline shows placeholder tile until D25
## PR

- [ ] Branch + PR when started
