# 24 — Live captions UX (optional SoT flag)

**Epic:** W3 — Meeting capture  
**Chunk:** Captions  
**Layer:** full  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** done  
**Blocked by:** 06 · 10  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

In-call LiveKit captions for live UX. Document decision: captions **not** default Transcription SoT (whisper preferred). Optional experiment path to persist captions as `source=livekit_captions` — behind flag only.

**Owns:** Live captions UI + explicit SoT policy in docs.

**Must not touch:** Replacing whisper path.

## App (frontend)

- [x] Live caption display (optional M1 polish)

## API (backend)

- [x] Flag + docs for captions→Transcription experiment
