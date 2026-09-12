# 20 — Meeting capture toggles

**Epic:** W3 — Meeting capture  
**Chunk:** Settings  
**Layer:** full  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** done  
**Blocked by:** 03 · 07  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

Persist and edit `record_session` / `transcribe` / `generate_notes` on Meeting room (defaults) + per Meeting override. `generate_notes` ⇒ `transcribe`.

**Owns:** Settings API + room settings UI.

**Must not touch:** Egress implementation (21).

## API (backend)

- [x] Fields on room + meeting
- [x] Validation: notes ⇒ transcribe

## App (frontend)

- [x] Room settings toggles
- [x] Per-Meeting override when scheduling/starting
