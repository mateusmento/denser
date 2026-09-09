# 02 — Location DB migrate + backfill

**Epic:** A — Artifact location  
**Chunk:** A0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 01  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Add location columns; backfill from `space_id`; keep `root_space_id`. Drop or stop writing artifact `space_id` after dual-read window if needed.

**Owns:** Drizzle schema + migration; backfill SQL; seed updates.

**Must not touch:** Public API cutover alone without 03; app (04).

## API (backend)

- [x] Columns `location_kind`, `location_id` (names per project convention)
- [x] Backfill: non-null space_id → kind=space, id=space_id; null → both null
- [x] root_space_id unchanged
- [x] Migration applies on empty + seeded DB

## App (frontend)

_N/A_

## Reviewer notes

`space_id` kept for dual-read. Insert/update paths dual-write location from `spaceId` until 03. Mapper exposes location fields.

## PR

- [ ] Branch + PR when started
