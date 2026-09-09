# 32 — Progress-bar time-coded markers

**Epic:** F — Recording social  
**Chunk:** F1 time-coded  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** open  
**Blocked by:** 26 · 30 · 31  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Render comment/reaction markers on player progress bar from timed social SoT.

**Owns:** Player marker overlay presentational.

**Must not touch:** Post-at-time (33) if split strictly — can stub with read-only markers first.

## API (backend)

- [ ] Timed comments/reactions include timestamp offset

## App (frontend)

- [ ] Markers on scrubber
- [ ] Click seeks
- [ ] Storybook
## PR

- [ ] Branch + PR when started
