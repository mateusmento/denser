# 17 — + New → Recording (space-filed)

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 14  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Create menu Recording opens capture → files Recording in current space (locationKind=space).

**Owns:** + New Recording flow + space Library appearance.

**Must not touch:** Conversation composer path (16/19); document insert (21).

## API (backend)

- [x] Create space-filed Recording
- [x] Space orphan upload (`POST /spaces/:id/attachments`) for Recording birth

## App (frontend)

- [x] + New → Recording
- [x] Opens capture dialog
- [x] Appears in Library / This Space
## PR

- [ ] Branch + PR when started
