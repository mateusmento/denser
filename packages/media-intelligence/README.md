# denser media-intelligence

Internal Rust service for Recording **ASR** (whisper-rs) and later Notes LLM polish ([ADR 0003](../../docs/adr/0003-recording-media-intelligence-rust.md)).

Ticket: [.scratch/meetings-intelligence/issues/31-whisper-rs-real-asr.md](../../.scratch/meetings-intelligence/issues/31-whisper-rs-real-asr.md)

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Liveness (+ whisper / Notes LLM env flags) |
| `POST` | `/v1/transcribe` | `{ storageKey, mimeType?, recordingArtifactId?, audioUrl? }` → `{ segments: [{ cueId, start, end, text }] }` |
| `POST` | `/v1/notes` | `{ transcriptionId?, segments }` → `{ title, body }` TipTap Notes |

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

Requires: **Rust**, **CMake**, a C/C++ toolchain, **clang/libclang** (bindgen for `whisper-rs-sys`), and **ffmpeg** on `PATH` for non-WAV containers (webm/mp4). WAV 16-bit/float is decoded in-process via `hound`.

### Docker (Compose)

```bash
# from repo root — install a ggml model under packages/media-intelligence/models/
# then in .env:
#   MEDIA_INTELLIGENCE_FEATURES=whisper
#   WHISPER_MODEL_PATH=/models/ggml-base.en.bin

pnpm media:up   # rebuilds with FEATURES from .env
# or one-shot: docker compose --profile media build --build-arg FEATURES=whisper media-intelligence

curl -s localhost:8091/health
# expect: "whisperFeature": true, "whisperModelConfigured": true
```

**Important:** `pnpm media:up` runs `docker compose up --build`. Without `MEDIA_INTELLIGENCE_FEATURES=whisper` in `.env`, Compose rebuilds the **stub** binary and replaces a whisper image.

The Dockerfile installs builder deps (clang/cmake) and runtime ffmpeg/libstdc++ so the whisper rebuild works.

### Local run (host toolchain)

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

## Notes (`POST /v1/notes`)

Default: **extractive** TipTap (prose + key points from cues). For LLM polish, set OpenAI-compatible env on the service.

**Not** the whisper ggml file — that is `WHISPER_MODEL_PATH` / `ggml-base.en.bin`. `NOTES_LLM_MODEL` is a **chat** model name (e.g. Ollama `llama3.2`, OpenAI `gpt-4o-mini`).

### Ollama on the host (no API key)

```bash
ollama pull llama3.2
# in repo .env — use host.docker.internal from inside the container (Compose maps it via host-gateway).
# Do NOT use 127.0.0.1 here: that is the container loopback, not your machine.
NOTES_LLM_BASE_URL=http://host.docker.internal:11434/v1
NOTES_LLM_MODEL=llama3.2
# NOTES_LLM_API_KEY=   # leave empty for Ollama
```

Then `pnpm media:up` (or recreate `media-intelligence`) and regenerate Notes.

### OpenAI Cloud (API key required)

Create a key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys):

```bash
NOTES_LLM_BASE_URL=https://api.openai.com/v1
NOTES_LLM_MODEL=gpt-4o-mini
NOTES_LLM_API_KEY=sk-...
```

Compose passes these through from the repo `.env`. Node uses `MEDIA_INTELLIGENCE_URL` for both ASR and Notes providers.

## Notes

LiveKit captions are **not** the default Transcription source of truth — whisper on captured audio/Recording is ([issue 24](../../.scratch/meetings-intelligence/issues/24-live-captions-ux.md)).
