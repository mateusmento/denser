# 18 — Save to Library (Recording refile)

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** open  
**Blocked by:** 07 · 14 · 15  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Refile conversation/document Recording to a space (default parent, optional picker). Host keeps reference. No copy.

**Owns:** Save to Library action + picker UX + refile call.

**Must not touch:** Dual location; blob duplicate.

## API (backend)

- [ ] Uses refile (07)
- [ ] Authz aligned with move

## App (frontend)

- [ ] Save to Library affordance
- [ ] Default parent space
- [ ] Optional space picker
- [ ] Host ref remains
## PR

- [ ] Branch + PR when started
