# Local LiveKit (Meetings A/V)

**Status:** Dev runbook  
**Domain:** [MEETINGS.md](./MEETINGS.md) · ticket [.scratch/meetings-intelligence/issues/30-livekit-local-compose.md](../.scratch/meetings-intelligence/issues/30-livekit-local-compose.md)

Denser mints LiveKit rooms/tokens when **all three** env vars are set. Otherwise the API uses a **stub** (lobby/API work; browser connect fails).

## Start the SFU

```bash
pnpm livekit:up
# equivalent: docker compose --profile media up -d livekit
```

Dev mode (`--dev`) uses:

| Key | Value |
| --- | --- |
| API key | `devkey` |
| API secret | `secret` |
| Signal | `ws://localhost:7880` |

## Point the API at it

In `.env` (see [`.env.example`](../.env.example)):

```bash
LIVEKIT_URL=ws://localhost:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
```

Restart `pnpm dev` / `pnpm dev:api` so the process picks up the vars.

## Smoke checklist

1. Open a space → **New → Meeting room** → open the room.
2. Host: Start meeting (camera/mic as desired).
3. Second browser / user: open same room → Join.
4. Confirm remote tile / audio (allow browser permissions).
5. Host End → both leave cleanly.

## Stop

```bash
pnpm livekit:down
```

## Out of scope here

- Production TURN / Redis multi-node — LiveKit deployment guides  
- Egress recording — [issue 32](../.scratch/meetings-intelligence/issues/32-livekit-egress-real.md)  
- Whisper ASR — [issue 31](../.scratch/meetings-intelligence/issues/31-whisper-rs-real-asr.md); optional `MEDIA_INTELLIGENCE_URL`
