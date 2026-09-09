# 09 — Publish / unpublish API

**Epic:** B — Public-facing share  
**Chunk:** B0 scaffold  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** open  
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

- [ ] Publish artifact only if space-filed or home root
- [ ] Publish space + nested inherit
- [ ] Unpublish clears token (v1)
- [ ] Authz Q9
- [ ] No artifact cascade on space unpublish

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
