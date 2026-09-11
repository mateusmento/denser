# 40 — Transcription authz (open ⇒ request/view)

**Epic:** G — Transcription  
**Chunk:** G1 UI  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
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

- [x] Enforce open for enqueue (session + `requireArtifactAccess`; matrix in `transcription-authz`)
- [x] Public: view ready transcript only (`toPublicRecordingTranscription`)

## App (frontend)

- [x] Hide request when !auth or !canOpen
- [x] Public share: read-only transcript when ready

## PR

- [ ] Branch + PR when started
