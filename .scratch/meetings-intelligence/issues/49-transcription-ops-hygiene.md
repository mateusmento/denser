# 49 — Transcription ops hygiene

**Epic:** W5 — Intelligence depth  
**Chunk:** Transcription / jobs  
**Layer:** api ∥ rust  
**Domain:** [ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md)  
**Status:** open  
**Blocked by:** 42  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Operational debt from the investigation pass:

1. **Silent `audioUrl` failure**: `resolveAudioUrl` errors swallow the exception and drop the URL (`http-transcription-provider.ts:37`) — the Rust side then can't fetch the blob and fails late/opaque. Surface the resolve error (`failed` with a clear reason) instead of silently omitting.
2. **Orphaned `transcription` rows**: `recording.transcriptionId` / `meeting.transcriptionId` are `ON DELETE SET NULL`; nothing GCs the row. Add cleanup on artifact/meeting teardown (or a periodic sweep).
3. **Whisper concurrency**: no worker concurrency/rate limit shared across API instances (ADR 0004 §Consequences asked to document it). Configuration for whisper capacity (queue `batchSize`/concurrency, or a Rust-side semaphore) + docs.
4. **In-process fallback**: `enqueue-transcription-job.ts:17` fire-and-forget is lost on process death. Keep only for tests/hermetic CI; production must require pg-boss (fail loudly if boss is down outside tests).

**Owns:** provider error surfacing, GC/sweep, concurrency config + ADR note, fallback policy.

**Must not touch:** Notes; captions; egress.

## Deliverable

- [ ] `resolveAudioUrl` failure → visible `failed` with reason (no silent omission)
- [ ] Orphan `transcription` rows cleaned up on teardown / sweep job
- [ ] Whisper concurrency/rate limits configurable + documented in ADR 0004
- [ ] In-process fallback gated to tests; production fails loud without pg-boss
- [ ] Tests: error surfacing, GC, concurrency config parsing

## Done when

A missing blob fails with a clear reason, orphaned transcriptions don't accumulate, whisper worker capacity is bounded and documented, and no job is silently lost.