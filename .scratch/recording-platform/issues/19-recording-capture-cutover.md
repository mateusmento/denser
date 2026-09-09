# 19 — Capture cutover: WebM attach → Recording + ref

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** open  
**Blocked by:** 16 · messaging 29  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Composer Record video stops creating plain video attachments as SoT; creates Recording + recording-ref instead.

**Owns:** useMessageComposerVideoRecording handoff change.

**Must not touch:** Leave dual SoT; meeting recordings.

## API (backend)

_N/A_

## App (frontend)

- [ ] Record → Recording create + ref
- [ ] No plain WebM message attachment for capture path
- [ ] Uploaded file video still regular attachment

## Reviewer notes

Messaging 29 remains historical for capture UX; this ticket is product cutover.
## PR

- [ ] Branch + PR when started
