# 11 — Recording links Transcription (API cutover)

**Epic:** W2 — Intelligence core  
**Chunk:** Transcription entity  
**Layer:** api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** 10  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

Enqueue/request/get transcription APIs use Transcription entity; Recording.transcriptionId SoT.

**Owns:** recordings transcription routes/services cutover.

**Must not touch:** UI beyond compile fixes.

## API (backend)

- [ ] POST/GET use Transcription rows
- [ ] Idempotent pending behavior preserved
- [ ] Tests updated

## App (frontend)

_N/A_ (covered by 10 read path)
