# 10 — Anonymous resolve-by-token API (read-only)

**Epic:** B — Public-facing share  
**Chunk:** B1 lanes  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 09  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Public endpoint resolves share token → space or artifact payload for anonymous viewers. Read-only.

**Owns:** Public resolve route + DTO; no membership required.

**Must not touch:** Comment/react for anonymous; token enumeration.

## API (backend)

- [x] GET by token
- [x] 404 when unpublished
- [x] Read-only fields
- [x] Rate-limit / no listing by guess

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
