# 38 — Persist whisper feature across media:up rebuilds

**Epic:** W4 dogfood  
**Chunk:** ops  
**Layer:** ops  
**Domain:** [LIVEKIT-LOCAL.md](../../../docs/LIVEKIT-LOCAL.md)  
**Status:** done  
**Blocked by:** 37  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

`pnpm media:up` uses `docker compose up --build` **without** `FEATURES=whisper`, so it replaces a whisper image with the stub binary. Pass build-arg from `.env` (e.g. `MEDIA_INTELLIGENCE_FEATURES=whisper`).

**Owns:** `docker-compose.yml` build args, `.env.example`, docs, optional `media:up` note.

## Deliverable

- [x] Compose `media-intelligence.build.args.FEATURES` from env
- [x] `.env.example` + LIVEKIT-LOCAL / README document `MEDIA_INTELLIGENCE_FEATURES=whisper`
- [x] Rebuild once with that env; `/health` stays `whisperFeature: true` after `media:up`

## Done when

Setting `MEDIA_INTELLIGENCE_FEATURES=whisper` in `.env` and running `pnpm media:up` keeps real ASR.
