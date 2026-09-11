# Transcription jobs: Postgres + pg-boss

On-demand Recording transcription (and later rewrite) jobs use **Postgres + [pg-boss](https://github.com/timgit/pg-boss)** as the durable work queue. The in-process fire-and-forget adapter behind `EnqueueTranscriptionJob` is temporary until this lands. Redis/BullMQ and RabbitMQ are not the default.

## Context

Transcription is critical and slow once whisper-rs is real: jobs must survive API restarts, support retries/backoff, and allow rate + concurrency limits across multiple API workers. denser already uses Postgres as the Recording SoT. Redis exists optionally for presence/realtime, not as a required job plane. Pub/sub (Postgres `LISTEN/NOTIFY` or Redis pub/sub) is a wake-up signal at best — not a durable queue.

## Decision

1. **Queue SoT** — **pg-boss** on the same Postgres instance (or the app’s primary DB). Jobs are claimed with Postgres row locking; retries, backoff, and concurrency are configured on the queue.
2. **Port stays** — Domain/application code continues to call `EnqueueTranscriptionJob`. The production adapter inserts/schedules via pg-boss; workers call `TranscriptionProvider` (stub today, Rust media-intelligence later).
3. **Transaction-friendly** — Prefer enqueue in the **same transaction** (or immediately after) that sets `transcription_status = pending`, so a failed request does not leave a pending Recording without a job, and a job is not created without the pending mark.
4. **Recording status remains SoT for UX** — UI still polls `none | pending | ready | failed` on the Recording. pg-boss is the job machinery; it does not replace that status enum.
5. **Not locked** — Redis/BullMQ as default; RabbitMQ; using `NOTIFY` or Redis pub/sub alone as the queue.

## Considered options

| Option | Why not default |
| --- | --- |
| In-process `Promise` (current stub path) | Lost on process death; no shared concurrency across API workers |
| Redis + BullMQ | Strong ergonomics, but adds a second critical store for ASR jobs |
| RabbitMQ | Extra broker ops without denser needing complex routing yet |
| Postgres `LISTEN/NOTIFY` only | Not durable — missed notify can drop work |
| Custom `transcription_job` table without pg-boss | Possible later; pg-boss already covers claim/retry/concurrency |

## Consequences

- Add pg-boss lifecycle to the API (start/stop with the process; migrate its schema).
- Replace `ports/enqueue-transcription-job.ts` in-process adapter with a pg-boss send; run workers that call `processTranscriptionJob` / provider.
- Keep stub provider until the Rust service exists; queue and ASR service can land in either order, but production ASR needs both.
- Document concurrency/rate limits (e.g. team-wide whisper capacity) when wiring workers.
