# 03 — Artifact APIs use location

**Epic:** A — Artifact location  
**Chunk:** A0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 01 · 02  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Create/update/read artifact services and routes use location as SoT. Derive `root_space_id` from host when `locationKind=artifact`.

**Owns:** Artifact domain service + routes; list-by-space queries via location.

**Must not touch:** Cycle checks body (05); host allowlist detail (06) beyond basic validation if split.

## API (backend)

- [x] Create/update accept locationKind/locationId
- [x] Read DTOs return location
- [x] List artifacts in space filters locationKind=space
- [x] When kind=artifact, set root_space_id from host
- [x] Stop writing artifact space_id as SoT (dual-read projection when locationKind=space only)

## App (frontend)

_N/A_

## Reviewer notes

Unblocks Epic B and C scaffolds. Legacy `spaceId` on create/patch still accepted and mapped via `resolveArtifactFiling`.

## PR

- [ ] Branch + PR when started
