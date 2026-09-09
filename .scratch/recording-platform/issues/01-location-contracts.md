# 01 — Location contracts (`locationKind` + `locationId`)

**Epic:** A — Artifact location  
**Chunk:** A0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** None  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Publish shared contracts for artifact location replacing parallel `space_id` SoT on artifacts. Keep `root_space_id`. Prefer columns (not `space:uuid` string) at rest.

**Owns:** `@denser/contracts` location types + Zod; document field semantics.

**Must not touch:** DB migration (02); HTTP handlers (03); app UI (04).

## API (backend)

- [x] `locationKind`: `space` | `artifact` | null
- [x] `locationId` branded id union / nullable
- [x] DTO / input patches include location fields
- [x] Deprecate artifact `space_id` in contracts with clear migration note

## App (frontend)

_N/A_

## Reviewer notes

Unlocks 02–03. `spaceId` remains on DTOs for dual-read until migrate + API cutover.

## PR

- [ ] Branch + PR when started
