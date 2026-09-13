# Local LiveKit + media-intelligence (Meetings)

**Status:** Dev runbook  
**Domain:** [MEETINGS.md](./MEETINGS.md) · tickets 30 / 31 / [33](../.scratch/meetings-intelligence/issues/33-media-intelligence-compose.md)

## Start (Compose)

```bash
# 1) Put LIVEKIT_* + MEDIA_INTELLIGENCE_URL in gitignored `.env` (never commit secrets)
cp -n .env.example .env
docker run --rm livekit/livekit-server:v1.9.1 generate-keys
# paste API Key / API Secret into .env as LIVEKIT_API_KEY / LIVEKIT_API_SECRET

pnpm media:up
```

| Service | Port | Purpose |
| --- | --- | --- |
| `livekit` | `7880` (signal), `7881` TCP, `7882` UDP | Meeting A/V SFU |
| `media-intelligence` | `8091` | Transcription ASR (stub image by default) |

Stop: `pnpm media:down`

Compose injects keys via `LIVEKIT_KEYS` from your `.env`. Do **not** put real key/secret pairs in `.env.example`, `deploy/livekit.yaml`, or other tracked files (GitHub secret scanning).

### API

Restart the API after `.env` has:

```bash
LIVEKIT_URL=ws://localhost:7880
LIVEKIT_API_KEY=<from generate-keys>
LIVEKIT_API_SECRET=<from generate-keys>
MEDIA_INTELLIGENCE_URL=http://127.0.0.1:8091
```

### Checks

```bash
curl -s localhost:8091/health
# LiveKit: open ws://localhost:7880 from a Meeting join after Start
```

## Smoke checklist (Meetings A/V)

1. Open a space → **New → Meeting room** → open the room.
2. Host: Start meeting.
3. Second browser / user: Join.
4. Confirm remote tile / audio.
5. Host End — or last participant Leave and wait ~45s (`MEETING_EMPTY_AUTO_END_GRACE_SECONDS`) for empty auto-end.

## Whisper in Docker (optional)

Image builds **stub** ASR by default. For whisper-rs (Dockerfile installs clang/cmake for the builder and ffmpeg at runtime), set in `.env`:

```bash
MEDIA_INTELLIGENCE_FEATURES=whisper
WHISPER_MODEL_PATH=/models/ggml-base.en.bin
# Put ggml-base.en.bin under packages/media-intelligence/models/
```

Then:

```bash
pnpm media:up
curl -s localhost:8091/health
# expect: "whisperFeature": true, "whisperModelConfigured": true
```

`media:up` rebuilds the image; without `MEDIA_INTELLIGENCE_FEATURES=whisper` it falls back to stub ASR.

See [packages/media-intelligence/README.md](../packages/media-intelligence/README.md).

## Meeting egress / recording (optional)

`pnpm media:up` also starts **Redis** + **livekit-egress**. The API still uses the **stub** MeetingEgress until:

1. `LIVEKIT_EGRESS=1` in `.env`
2. S3 blob credentials (`AWS_*` / `BLOB_STORE_*`) so egress can upload MP4/OGG
3. API process restarted

Then Start Meeting with `record_session` (or audio-only `transcribe`) starts Room Composite egress; End Meeting stops it and attaches a Recording on the Meeting room.

## Live captions (optional)

In the app `.env` / Vite env:

```bash
VITE_LIVE_CAPTIONS_UX=1
```

Shows the in-call strip and uses **browser Web Speech** for the local mic (Chrome/Edge). Not Transcription SoT — see [LIVE-CAPTIONS-POLICY.md](./LIVE-CAPTIONS-POLICY.md).
