# 11 — Library: publish & copy-link UI (artifacts)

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

Space Library / This Space: publish/unpublish artifact + copy public link for who may publish.

**Owns:** Publish controls on artifact chrome in Library.

**Must not touch:** Space-level publish (12); public route chrome (13).

## API (backend)

_N/A_

## App (frontend)

- [x] Publish/unpublish affordance
- [x] Copy link
- [x] Hide when !canPublish
- [x] Only space-filed artifacts
## PR

- [ ] Branch + PR when started
