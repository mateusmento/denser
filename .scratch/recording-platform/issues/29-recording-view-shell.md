# 29 — Recording view shell (slots)

**Epic:** E — Video player  
**Chunk:** E1 wire  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 28  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Layout shell around player with slots/regions for comments, reactions, transcription. Empty slots OK.

**Owns:** RecordingView presentational + container shell.

**Must not touch:** Implement social/transcript features (those fill slots).

## API (backend)

_N/A_

## App (frontend)

- [x] Shell layout
- [x] Slots for comments/reactions/transcript
- [x] Storybook
## PR

- [ ] Branch + PR when started
