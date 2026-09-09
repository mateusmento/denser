# 03 — Artifact APIs use location

**Epic:** A — Artifact location  
**Chunk:** A0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** open  
**Blocked by:** 01 · 02  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Create/update/read artifact services and routes use location as SoT. Derive `root_space_id` from host when `locationKind=artifact`.

**Owns:** Artifact domain service + routes; list-by-space queries via location.

**Must not touch:** Cycle checks body (05); host allowlist detail (06) beyond basic validation if split.

## API (backend)

- [ ] Create/update accept locationKind/locationId
- [ ] Read DTOs return location
- [ ] List artifacts in space filters locationKind=space
- [ ] When kind=artifact, set root_space_id from host
- [ ] Stop writing artifact space_id

## App (frontend)

_N/A_

## Reviewer notes

Unblocks Epic B and C scaffolds.
## PR

- [ ] Branch + PR when started
