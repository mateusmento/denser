# 30 — Comments on Recording

**Epic:** F — Recording social  
**Chunk:** F0 social  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 29  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Reuse messaging comments with parentKind=recording + parentId. List + post for who can open.

**Owns:** Comments API host + Recording view comments panel.

**Must not touch:** Time-coded markers (32–33); attachments on Recording.

## API (backend)

- [x] List/post comments for recording parent
- [x] Authz: can open

## App (frontend)

- [x] Comments panel in shell
- [x] Post + list
## PR

- [x] Branch + PR when started
