# 13 — Shared job queues for Notes generate

**Epic:** W2 — Intelligence core  
**Chunk:** Jobs  
**Layer:** api  
**Domain:** [ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md) · [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** 12  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

`EnqueueNotesJob` port + pg-boss queue; depends on ready Transcription; updates same Notes Document on regenerate.

**Owns:** Notes job enqueue/worker skeleton (provider stub OK).

**Must not touch:** TipTap timed-cue (18); Meeting W3 chain (22).

## API (backend)

- [ ] EnqueueNotesJob port
- [ ] Queue + worker
- [ ] Status surface for Notes generate (pending on Document or job row)

## App (frontend)

_N/A_
