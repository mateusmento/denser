# 42 — Async transcription with provider job status + resume

**Epic:** W5 — Intelligence depth  
**Chunk:** Transcription  
**Layer:** rust ∥ api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md) · [ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md)  
**Status:** open  
**Blocked by:** 31 · 33  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Today `POST /v1/transcribe` is a single blocking HTTP call (`http-transcription-provider.ts:45`) executed inside one pg-boss job that expires after 30 min (`pg-boss.ts:53`) and re-runs whisper over the **full file** on each of the 3 retries. A long recording can blow the expiry and waste ASR work.

Make transcription async on the media-intelligence side:

1. `POST /v1/transcribe` returns a **job id** instead of blocking.
2. `GET /v1/transcribe/:id` reports `queued | processing | ready | failed`, optional progress, and the segments when `ready`.
3. Node `http-transcription-provider` **polls** the job instead of one-shot; the worker loop stays as-is (row status remains UX SoT per ADR 0004 §4).
4. Whisper **resume**: on retry, reuse persisted decode/partial state instead of re-decoding the whole file (or at minimum surface progress so the operator can see ASR is alive).
5. Revisit pg-boss `expireInSeconds` / retry policy for long-running ASR.

**Owns:** job registry in media-intelligence, poll in `http-transcription-provider.ts`, worker loop, progress surface to API status.

**Must not touch:** captions-as-SoT (44); Notes generation (45–48); queue names / ports (keep `TRANSCRIPTION_QUEUE`, `EnqueueTranscriptionJob`).

## Deliverable

- [ ] Async submit + status endpoint in Rust, stub path returns immediately
- [ ] Node provider polls with timeout; still throws → worker marks `failed`
- [ ] Whisper resume on retry (no full re-decode)
- [ ] pg-boss expiry/retry tuned for long ASR
- [ ] Tests: poll-success, poll-timeout, resume path; e2e uses 60-min synthetic audio

## Done when

A 60-min recording transcribes without hitting pg-boss expiry, and a transient failure retries from saved ASR state instead of re-running the whole file.