# Meetings + intelligence — current session

**Updated:** 2026-09-11  
**Branch:** `agent/recording-platform-01-location`

## Active question

> With a ggml Whisper model on disk, can Recording transcription produce real timed cues via media-intelligence (not hardcoded stub text)?

## Active task

**[31 — Real whisper-rs ASR](./issues/31-whisper-rs-real-asr.md)** — `open`

## Just finished

**[30 — Local LiveKit SFU](./issues/30-livekit-local-compose.md)** — `done` (compose + env + [LIVEKIT-LOCAL.md](../../docs/LIVEKIT-LOCAL.md); manual two-browser A/V smoke remaining)

## Next after 31

1. Dogfood **30** smoke if not done
2. **[32 — Real LiveKit egress](./issues/32-livekit-egress-real.md)** (needs 30)

## Defer

- LiveKit Cloud as default
- Notes LLM in Rust (keep stub)
- LiveKit captions as Transcription SoT
- Production TURN / Redis cluster

## Session rule

Do not implement a feature before its issue exists. Commit when ending a session (or when an issue hits done-when).
