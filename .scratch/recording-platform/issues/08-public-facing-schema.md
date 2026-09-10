# 08 — publicFacing + share token schema

**Epic:** B — Public-facing share  
**Chunk:** B0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 03  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Add `publicFacing` (or equivalent) + unguessable share token on **space** and **artifact**. Distinct from Space visibility.

**Owns:** Contracts + drizzle + migration.

**Must not touch:** Publish API behavior (09); public routes (13).

## API (backend)

- [x] Fields on space + artifact
- [x] Token opaque/unguessable
- [x] Null token when not published
- [x] Contracts exported

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
