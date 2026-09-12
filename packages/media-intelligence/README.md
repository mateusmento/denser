# denser media-intelligence

Internal Rust service for Recording **ASR** (whisper-rs) and later Notes LLM polish ([ADR 0003](../../docs/adr/0003-recording-media-intelligence-rust.md)).

Ticket: [.scratch/meetings-intelligence/issues/31-whisper-rs-real-asr.md](../../.scratch/meetings-intelligence/issues/31-whisper-rs-real-asr.md)

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Liveness (+ whether whisper feature / model env is set) |
| `POST` | `/v1/transcribe` | `{ storageKey, mimeType?, recordingArtifactId?, audioUrl? }` → `{ segments: [{ cueId, start, end, text }] }` |

## Docker Compose (recommended local)

```bash
# from repo root — starts LiveKit + this service (stub ASR)
pnpm media:up
curl -s localhost:8091/health
```

Point the API at it via `MEDIA_INTELLIGENCE_URL=http://127.0.0.1:8091` (see [`.env.example`](../../.env.example) and [docs/LIVEKIT-LOCAL.md](../../docs/LIVEKIT-LOCAL.md)).

## Local run without Docker (stub ASR)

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

Requires: **Rust**, **CMake**, a C/C++ toolchain, and **ffmpeg** on `PATH` for non-WAV containers (webm/mp4). WAV 16-bit/float is decoded in-process via `hound`.

1. Download a ggml Whisper model, e.g. [ggml-base.en.bin](https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin).
2. Build/run with the feature flag and model path:

```bash
cd packages/media-intelligence
export WHISPER_MODEL_PATH=/path/to/ggml-base.en.bin
# optional: WHISPER_LANGUAGE=en
cargo run --features whisper
```

3. API must send a fetchable audio source. Prefer configuring BlobStore so the HTTP provider attaches `audioUrl` via `getUrl(storageKey)`. Alternatives for dogfood:
   - `MEDIA_AUDIO_ROOT=/path/to/blobs` and `storageKey` relative under that root
   - absolute path or `file:///…` as `storageKey`

4. Prefer **audio** blobs for Meetings that set `transcribe` without full `record_session` video egress.

Without `WHISPER_MODEL_PATH`, even a `--features whisper` binary falls back to stub cues.

## Notes

LiveKit captions are **not** the default Transcription source of truth — whisper on captured audio/Recording is ([issue 24](../../.scratch/meetings-intelligence/issues/24-live-captions-ux.md)).
