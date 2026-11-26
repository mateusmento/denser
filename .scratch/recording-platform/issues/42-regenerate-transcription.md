# 42 — Regenerate transcription from Recording view

**Epic:** G — Transcription  
**Chunk:** G1 UI / G2 API  
**Layer:** api ∥ app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md) · [ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md)  
**Status:** implemented  
**Blocked by:** 37 (worker/provider)  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

The Recording transcript panel today gates re-queue on `none | failed` only: `shouldEnqueueTranscription` (`transcription.ts:7`) treats `ready` as an idempotent no-op. A ready transcript can’t be re-run, so the panel has no “Regenerate” affordance in the ready state.

Add **regenerate** to the existing on-demand request flow:

1. Backend: `requestRecordingTranscription` accepts a `force` (regenerate) flag that re-enqueues even when status is `ready` — `ready → pending` in the same tx, clearing segments, reusing the atomic `markTranscriptionPendingIfIdle` path (ADR 0004 enqueue-in-tx preserved).
2. Contracts: `RequestRecordingTranscriptionInput` with `regenerate?: boolean`.
3. App: “Regenerate” secondary button on the ready transcript (mirrors Notes panel `Regenerate`), gated by the same `canRequest` as Request/Retry; pending state and list render unchanged.

**Owns:** request flag + authz (same as Request), repo transition, panel ready-state button.

**Must not touch:** worker/provider behavior (37); Notes regeneration; cue↔seek (39).

## API (backend)

- [x] `RequestRecordingTranscriptionInput` (`regenerate: boolean`)
- [x] `requestRecordingTranscription` honors flag (`ready → pending`, clears segments, enqueues in-tx)
- [x] Route accepts body; no new endpoint
- [x] Unit tests: `ready + regenerate → pending` enqueues once; `ready` without flag stays no-op

## App (frontend)

- [x] Panel ready state: “Regenerate” button (outline, `canRequest` gated)
- [x] Composable exposes the flag through the request mutation
- [x] Storybook: ready-with-regenerate story

## PR

- [ ] Branch + PR when started

## Done when

With a ready transcript, clicking Regenerate returns the panel to pending and re-enqueues exactly one job; without the flag, ready stays a no-op.