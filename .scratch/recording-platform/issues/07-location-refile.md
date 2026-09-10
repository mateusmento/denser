# 07 — Save-to-Library / refile location command

**Epic:** A — Artifact location  
**Chunk:** A1 refile  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md) · [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 03  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Command to set `locationKind=space` + target space id; recompute `root_space_id`. Singular location (no dual-file). Hosts keep reference joins separately (Recording C18).

**Owns:** Refile API + authz hooks (caller supplies who may move).

**Must not touch:** Recording-specific UI picker (C18); blob copy.

## API (backend)

- [x] PATCH/refile endpoint or command
- [x] Default target = parent space of host when provided
- [x] No second blob
- [x] Preserves identity

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
