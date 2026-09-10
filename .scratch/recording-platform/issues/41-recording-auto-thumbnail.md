# 41 — Recording auto thumbnail generation

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 14  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Auto-extract a frame thumbnail after Recording media is available. Manual picker is out of scope (separate later).

**Owns:** Thumb generation job or sync extract + store URL on Recording.

**Must not touch:** Manual frame picker UI.

## API (backend)

- [x] Persist thumbnail URL/key on Recording
- [x] Generate after create/upload

## App (frontend)

- [x] Tiles/Files use thumb when present

## Reviewer notes

Unblocks rich D24/D25; can parallel with 16.

**v1 generation:** sync first-frame JPEG via system `ffmpeg` on PATH after create (`BlobStore.readObject` → extract → `putObject` → `thumbnail_storage_key`). No sharp/ffmpeg-static in-repo; missing ffmpeg leaves `thumbnailUrl` null (icon fallback).

## PR

- [ ] Branch + PR when started
