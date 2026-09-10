# 26 — Shared video player presentational

**Epic:** E — Video player  
**Chunk:** E0 player  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** None  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Reusable player: play/pause, seek, current/duration, fullscreen. No Recording social.

**Owns:** Design-system or modules video player + Storybook.

**Must not touch:** Time-coded markers (32); transcription cues (39).

## API (backend)

_N/A_

## App (frontend)

- [x] Player presentational
- [x] Keyboard a11y basics
- [x] Storybook with fixture URL
## PR

- [ ] Branch + PR when started
