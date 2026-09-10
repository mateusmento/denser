# 25 — Message recording-ref tile + badges

**Epic:** D — Files + tiles  
**Chunk:** D1 Recording tiles  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 15 · 23  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Message tile for recording-ref: thumbnail/icon, collapsed reaction + comment count badges (0 OK until F). Click → watch dialog (wire E28 when ready).

**Owns:** Recording reference message presentational + container wiring.

**Must not touch:** Manual thumb picker; full social panels.

## API (backend)

_N/A_

## App (frontend)

- [x] Tile UI
- [x] Badge slots
- [x] Click → dialog hook
- [x] Storybook
## PR

- [ ] Branch + PR when started
