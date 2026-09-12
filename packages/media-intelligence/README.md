# denser media-intelligence

Internal Rust service for Recording **ASR** (whisper-rs) and later Notes LLM polish ([ADR 0003](../../docs/adr/0003-recording-media-intelligence-rust.md)).

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Liveness |
| `POST` | `/v1/transcribe` | `{ storageKey, mimeType?, recordingArtifactId? }` → `{ segments: [{ cueId, start, end, text }] }` |

## Local run (stub ASR)

```bash
# Requires Rust toolchain (rustup).
cd packages/media-intelligence
cargo run
# listens on :8091 (override with PORT=)
curl -s localhost:8091/health
```

Point the Node API at it:

```bash
MEDIA_INTELLIGENCE_URL=http://127.0.0.1:8091 pnpm --filter api dev
```

When unset, the API keeps the in-process **stub** TranscriptionProvider (CI / Testcontainers).

## whisper-rs (real ASR)

1. Download a ggml Whisper model (e.g. `ggml-base.en.bin`).
2. Enable the `whisper` Cargo feature and set `WHISPER_MODEL_PATH` (wired in a follow-up; stub is the default until models are present).
3. Prefer **audio** blobs for Meetings that set `transcribe` without full `record_session` video egress.

## Notes

LiveKit captions are **not** the default Transcription source of truth — whisper on captured audio/Recording is ([issue 24](../../.scratch/meetings-intelligence/issues/24-live-captions-ux.md)).
