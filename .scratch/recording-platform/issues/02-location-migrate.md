# 02 — Location DB migrate + backfill

**Epic:** A — Artifact location  
**Chunk:** A0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** open  
**Blocked by:** 01  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Add location columns; backfill from `space_id`; keep `root_space_id`. Drop or stop writing artifact `space_id` after dual-read window if needed.

**Owns:** Drizzle schema + migration; backfill SQL; seed updates.

**Must not touch:** Public API cutover alone without 03; app (04).

## API (backend)

- [ ] Columns `location_kind`, `location_id` (names per project convention)
- [ ] Backfill: non-null space_id → kind=space, id=space_id; null → both null
- [ ] root_space_id unchanged
- [ ] Migration applies on empty + seeded DB

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
