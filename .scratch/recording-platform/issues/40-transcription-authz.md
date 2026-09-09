# 40 — Transcription authz (open ⇒ request/view)

**Epic:** G — Transcription  
**Chunk:** G1 UI  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** open  
**Blocked by:** 36  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Only who can open the Recording may request or view transcript; anonymous public read-only may view if published+ready, not enqueue without auth (align with P4).

**Owns:** Authz matrix tests + UI gating.

**Must not touch:** Broaden to workspace-wide without open.

## API (backend)

- [ ] Enforce open for enqueue
- [ ] Public: view ready transcript only if product allows read-only

## App (frontend)

- [ ] Hide request when !auth or !canOpen
## PR

- [ ] Branch + PR when started
