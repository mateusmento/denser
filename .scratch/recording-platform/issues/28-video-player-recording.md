# 28 — Wire player for Recording (dialog + route)

**Epic:** E — Video player  
**Chunk:** E1 wire  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** open  
**Blocked by:** 14 · 26  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Conversation: watch dialog. Space-filed: watch route. Uses Recording blob URL.

**Owns:** Recording watch dialog + route wiring.

**Must not touch:** Comments/reactions panels (F); public anonymous shell can reuse (13).

## API (backend)

- [ ] Playback URL / signed GET for Recording media

## App (frontend)

- [ ] Dialog from conversation tile
- [ ] Route for space-filed
- [ ] Player wired
## PR

- [ ] Branch + PR when started
