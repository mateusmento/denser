# 47 — Notes ownership check + idempotent enqueue + source truth

**Epic:** W5 — Intelligence depth  
**Chunk:** Notes / Transcription governance  
**Layer:** api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** 40 · 17  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Three correctness gaps in the Notes/transcription write path:

1. **Ownership**: `generateNotes` (`notes/service.ts:102`) validates the recording↔transcription link only for the `recording` host (`:113`). For `meeting_room` there's no check the transcription belongs to that room — a client can create orphaned Notes on any room for any ready transcription. Mirror the recording check via `findMeetingByTranscriptionId`/room link before creating.
2. **Idempotent enqueue**: two concurrent `generateNotes` calls for the same transcription can double-enqueue (`enqueue-notes-job.ts:15`); last-writer-wins on the doc. Add a uniqueness/singleton guard (e.g. dedupe key per transcription or check pending status before enqueue).
3. **Source truth**: `markTranscriptionReady` hardcodes `"whisper"` (`repository.ts:178`) even for stub/captions output — source must come from the provider (digested by **44**; the shared plumbing lands here if 44 isn't done first).

**Owns:** ownership validation in `generateNotes`, enqueue dedupe, source plumbing through the provider port + repository.

**Must not touch:** Notes content quality (45, 46, 48); egress.

## Deliverable

- [ ] Meeting-room host validates transcription↔room ownership; leaks 403/404 Not Found
- [ ] Enqueue guarded so one pending Notes job per transcription (no double work)
- [ ] `source` propagated from provider, not defaulted
- [ ] Tests: orphan attempt rejected, concurrent generate → single job, source attribution

## Done when

Meeting-room Notes only for that room's own transcription; concurrent requests don't duplicate work; stored `source` reflects the actual producer.