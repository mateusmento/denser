# 12 — pg-boss lifecycle + EnqueueTranscriptionJob adapter

**Epic:** W2 — Intelligence core  
**Chunk:** Jobs  
**Layer:** api  
**Domain:** [ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md)  
**Status:** open  
**Blocked by:** 11  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

Start/stop pg-boss with API; replace in-process fire-and-forget; enqueue in same transactional boundary as pending; workers call processTranscriptionJob; retries + concurrency config.

**Owns:** Job infrastructure + enqueue adapter.

**Must not touch:** whisper binary (14); Notes jobs (17) beyond shared boss instance.

## API (backend)

- [ ] pg-boss dependency + schema
- [ ] EnqueueTranscriptionJob → boss.send
- [ ] Worker concurrency / retry policy
- [ ] Transaction-friendly pending + enqueue

## App (frontend)

_N/A_
