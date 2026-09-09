# 33 — Post reaction/comment at current time

**Epic:** F — Recording social  
**Chunk:** F1 time-coded  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** open  
**Blocked by:** 32  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Create reaction/comment stamped with player currentTime; marker appears; seek on click.

**Owns:** Post-at-time commands + UI affordances.

**Must not touch:** Transcription cues.

## API (backend)

- [ ] Accept timeOffset on create

## App (frontend)

- [ ] React/comment at playhead
- [ ] Markers update
## PR

- [ ] Branch + PR when started
