# 18 — Save to Library (Recording refile)

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 07 · 14 · 15  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Refile conversation/document Recording to a space (default parent, optional picker). Host keeps reference. No copy.

**Owns:** Save to Library action + picker UX + refile call.

**Must not touch:** Dual location; blob duplicate.

## API (backend)

- [x] Uses refile (07)
- [x] Authz aligned with move

## App (frontend)

- [x] Save to Library affordance
- [x] Default parent space
- [x] Optional space picker
- [x] Host ref remains
## PR

- [ ] Branch + PR when started
