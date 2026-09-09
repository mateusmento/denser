# 21 — Document insert → Recording

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** open  
**Blocked by:** 15  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Insert Recording into document: location on document; body embed + document Files when available.

**Owns:** Doc insert flow + embed.

**Must not touch:** Block conversation path; full doc attachments platform if missing (coordinate).

## API (backend)

- [ ] Create Recording locationKind=artifact locationId=document
- [ ] Ref/embed association

## App (frontend)

- [ ] Insert Recording
- [ ] Embed preview
- [ ] Files list when doc attachments exist

## Reviewer notes

May lag behind conversation path.
## PR

- [ ] Branch + PR when started
