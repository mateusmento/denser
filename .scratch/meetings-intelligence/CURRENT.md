# Meetings + intelligence — current session

**Updated:** 2026-09-12  
**Branch:** `agent/recording-platform-01-location`

## Active question

_(39–41 done — empty auto-end grace, Notes via media-intelligence, live captions wired)_

## Active task

_None — commit 39–41 when ready_

## Just finished

- **[39](./issues/39-empty-auto-end-grace.md)** — Empty auto-end grace (~45s) + leave API from in-call
- **[40](./issues/40-notes-llm-provider.md)** — Notes HTTP → media-intelligence (`/v1/notes`, extractive / optional LLM)
- **[41](./issues/41-live-captions-wire.md)** — Web Speech live captions when `VITE_LIVE_CAPTIONS_UX=1`
- **[37](./issues/37-whisper-docker-build-deps.md)** — Docker clang/cmake for whisper builds
- **[38](./issues/38-media-up-whisper-build-arg.md)** — Compose build-arg from `.env` so `media:up` does not wipe whisper

## Defer

- Captions as Transcription SoT
- Workspace RAG Notes
- LiveKit Agents STT (replace browser Web Speech)

## Session rule

Do not implement a feature before its issue exists. Commit when ending a session (or when an issue hits done-when).
