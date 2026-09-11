# 39 — Transcript cues ↔ seek player

**Epic:** G — Transcription  
**Chunk:** G1 UI  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 26 · 37 · 38  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Click cue seeks player; optional highlight current cue while playing.

**Owns:** Cue list ↔ player bridge.

**Must not touch:** Edit transcript.

## API (backend)

_N/A_

## App (frontend)

- [x] Cue click seeks
- [x] Active cue highlight
- [x] Storybook

## PR

- [ ] Branch + PR when started
