# 04 — App filing / types read location

**Epic:** A — Artifact location  
**Chunk:** A0 scaffold  
**Layer:** app  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** open  
**Blocked by:** 03  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Update contracts consumers, query keys, and filing UI to read/write location instead of artifact space_id.

**Owns:** App types, sync composables, create/move filing flows that set parent space.

**Must not touch:** Save-to-Library Recording UX (C18); public-facing UI (B11).

## API (backend)

_N/A_

## App (frontend)

- [ ] Types/DTOs use location fields
- [ ] Create-in-space sets locationKind=space
- [ ] Lists filter by location
- [ ] No remaining writers of artifact space_id
## PR

- [ ] Branch + PR when started
