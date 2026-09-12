# Meetings + intelligence — current session

**Updated:** 2026-09-11  
**Branch:** `agent/recording-platform-01-location`

## Active question

> When `record_session` is on, does End Meeting attach a real Recording via LiveKit egress (not the stub)?

## Active task

**[32 — Real LiveKit egress → Recording attach](./issues/32-livekit-egress-real.md)** — `open`

## Just finished

**[33 — media-intelligence Docker + Compose](./issues/33-media-intelligence-compose.md)** — `done`

## Earlier this wave

- **25** tile + create menu — done  
- **30** LiveKit local — done  
- **31** whisper-rs feature — done  

## Defer

- LiveKit Cloud as default
- Notes LLM in Rust (keep stub)
- LiveKit captions as Transcription SoT
- Production TURN / Redis cluster
- Whisper model baked into Docker image

## Session rule

Do not implement a feature before its issue exists. Commit when ending a session (or when an issue hits done-when).
