# 15 — Recording-reference attachment type

**Epic:** C — Recording artifact  
**Chunk:** C0 scaffold  
**Layer:** api  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md) · [ATTACHMENTS.md](../../../docs/ATTACHMENTS.md)  
**Status:** resolved  
**Blocked by:** 14  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Attachment variant that points at Recording id and does **not** own/refcount the Recording blob. Soft-delete message releases join only.

**Owns:** Attachment model discrimination; sync/release paths skip reclaim for recording-refs.

**Must not touch:** Change regular attachment reclaim (17 messaging); Recording GC via refcount.

## API (backend)

- [x] recording-ref attachment shape
- [x] Join to message/doc
- [x] release join ≠ delete Recording blob
- [x] Reclaim ignores recording-ref for Recording media

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
