# 09 — Publish / unpublish API

**Epic:** B — Public-facing share  
**Chunk:** B0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 08  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Toggle public-facing. Q9 actors: personal home owner/creator; private space canManage. Nested spaces inherit; artifacts not auto-public. No cascade clear of child artifact flags on space unpublish.

**Owns:** Publish/unpublish commands + authz + inherit rules.

**Must not touch:** Anonymous resolve (10); UI (11–12).

## API (backend)

- [x] Publish artifact only if space-filed or home root
- [x] Publish space + nested inherit
- [x] Unpublish clears token (v1)
- [x] Authz Q9
- [x] No artifact cascade on space unpublish

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
