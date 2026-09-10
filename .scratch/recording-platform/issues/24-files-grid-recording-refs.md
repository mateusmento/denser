# 24 — Files grid lists recording-refs

**Epic:** D — Files + tiles  
**Chunk:** D1 Recording tiles  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 15 · 22  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Conversation Files lists recording-reference attachments alongside regular files; show thumb when available else icon.

**Owns:** Files list mapping for recording-refs.

**Must not touch:** Auto thumbnail generation pipeline (pair with thumb issue / 25).

## API (backend)

- [x] List endpoint includes recording-refs + thumb URL if any _(delivered list already returns refs via AttachmentDto.recording)_

## App (frontend)

- [x] Recording cells in grid
- [x] Click opens dialog later (E28) or stub
## PR

- [ ] Branch + PR when started
