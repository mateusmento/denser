# 21 — Document insert → Recording

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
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

- [x] Create Recording locationKind=artifact locationId=document
- [x] Ref/embed association (TipTap `recordingEmbed` node with `recordingId` / `src` / `title`)

## App (frontend)

- [x] Insert Recording (document slash menu → capture → `POST /documents/:id/recordings`)
- [x] Embed preview (VideoPlayer in editor node view; thumb stub when no src)
- [ ] Files list when doc attachments exist — **deferred**: no document attachment / Files platform yet; do not invent one here.

## Deferral

Document Files (recording-ref joins on docs) waits on attachments-on-documents. This slice ships create-at-document + body embed only.

## Reviewer notes

May lag behind conversation path.
## PR

- [ ] Branch + PR when started
