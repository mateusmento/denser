# 23 — Message timeline attachment thumbs / icons

**Epic:** D — Files + tiles  
**Chunk:** D0 UI  
**Layer:** app  
**Domain:** [ATTACHMENTS.md](../../../docs/ATTACHMENTS.md)  
**Status:** resolved  
**Blocked by:** messaging 20  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Timeline attachment strip: thumbnails for images/video frames if cheap; icons otherwise.

**Owns:** Message attachment presentational tiles.

**Must not touch:** Recording-ref specific tile (25).

## API (backend)

_N/A_

## App (frontend)

- [x] Thumbs or icons per mime
- [x] Consistent with Files grid language
- [x] Storybook
## PR

- [ ] Branch + PR when started
