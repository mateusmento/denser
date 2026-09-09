# 06 — Host allowlist (conversation | document)

**Epic:** A — Artifact location  
**Chunk:** A1 integrity  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 03  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

`locationKind=artifact` may only point at conversation or document hosts. Expand later per kind.

**Owns:** Allowlist check + tests.

**Must not touch:** New host kinds; spaces-in-artifacts.

## API (backend)

- [x] Allow conversation + document only
- [x] Reject other artifact kinds as hosts
- [x] Tests

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
