# 12 — Space settings: publish space

**Epic:** B — Public-facing share  
**Chunk:** B1 lanes  
**Layer:** app  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 09  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Space settings UI to publish/unpublish space; communicate nested inherit vs artifacts not auto-public.

**Owns:** Space settings share section.

**Must not touch:** Artifact Library controls (11).

## API (backend)

_N/A_

## App (frontend)

- [x] Publish space toggle
- [x] Copy space public link
- [x] canManage / owner gating
- [x] Copy explains nested spaces vs artifacts
## PR

- [ ] Branch + PR when started
