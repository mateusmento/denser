# Meetings + intelligence — current session

**Updated:** 2026-09-11  
**Branch:** `agent/recording-platform-01-location`

## Active question

_(W4 polish 34–35 done — pick dogfood or next product slice)_

## Active task

_None_

## Just finished

- **[34 — Meeting history intelligence feedback](./issues/34-meeting-history-feedback.md)** — `done`
- **[35 — Move any library artifact](./issues/35-move-any-library-artifact.md)** — `done`

## Wave 4 done set

- **25** tile + create menu  
- **30** LiveKit local  
- **31** whisper-rs feature  
- **33** media-intelligence Compose  
- **32** LiveKit egress → Recording  
- **34** history Transcribing… / Notes pending + poll  
- **35** Move any library kind (refile + gallery menu)

## Defer / next candidates

- **Dogfood** End Meeting with `LIVEKIT_EGRESS=1` + S3 + (optional) whisper image → verify history pipeline
- Notes LLM in Rust (keep stub)
- LiveKit captions as Transcription SoT
- Production TURN / Redis cluster
- Whisper model baked into Docker image
- LiveKit Cloud as default
- Force-mute / remaining in-call chrome (MEETINGS.md)
- Document header **Move** still “coming soon” (gallery move is done)

## Session rule

Do not implement a feature before its issue exists. Commit when ending a session (or when an issue hits done-when).
