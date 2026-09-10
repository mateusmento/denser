# 27 — Wire player for video attachments

**Epic:** E — Video player  
**Chunk:** E1 wire  
**Layer:** app  
**Domain:** [ATTACHMENTS.md](../../../docs/ATTACHMENTS.md)  
**Status:** resolved  
**Blocked by:** 26 · messaging 20  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Play regular video attachments in message/Files via shared player (not Recording social).

**Owns:** Attachment video open → player.

**Must not touch:** Recording artifact viewer (28).

## API (backend)

_N/A_

## App (frontend)

- [x] Message video opens player
- [x] Files video opens player
## PR

- [ ] Branch + PR when started
