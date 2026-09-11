# 10 — First-class Transcription model + migrate Recording

**Epic:** W2 — Intelligence core  
**Chunk:** Transcription entity  
**Layer:** api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** None (∥ W1)  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

Transcription domain table + contracts (`cueId`, status, source). Migrate `recording.transcription_*` → `transcriptionId`.

**Owns:** Schema, contracts, migration, Recording link.

**Must not touch:** pg-boss (12); whisper (14); Notes (16).

## API (backend)

- [ ] transcription table + cueId on segments
- [ ] Contracts / ports updated
- [ ] Backfill + drop old Recording columns
- [ ] GET transcription by id / via Recording

## App (frontend)

- [ ] Adapt transcript panel to Transcription entity (read path)
