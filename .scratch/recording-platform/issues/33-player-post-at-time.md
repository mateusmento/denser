# 33 — Post reaction/comment at current time

**Epic:** F — Recording social  
**Chunk:** F1 time-coded  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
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

- [x] Accept timeOffset on create (comments: `timeOffsetMs`)

## App (frontend)

- [x] Comment at playhead (stamp toggle + markers on scrubber)
- [x] Markers update; click marker / timed comment seeks

**Note:** Recording reactions stay artifact-level aggregates (issue 31). Timed reactions need a separate schema — deferred.

## PR

- [ ] Branch + PR when started
