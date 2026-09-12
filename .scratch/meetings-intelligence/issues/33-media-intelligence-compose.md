# 33 — media-intelligence Docker image + Compose (media profile)

**Epic:** W4 — Ops depth (real media plane)  
**Chunk:** Ops  
**Layer:** ops ∥ docs  
**Domain:** [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md)  
**Status:** done  
**Blocked by:** 30 · 31  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [CURRENT.md](../CURRENT.md)

## What to build

Run **media-intelligence** from Docker Compose (media profile) alongside LiveKit. Generate local LiveKit API key/secret (replace `--dev` defaults) and document them in `.env.example`.

**Owns:** Dockerfile, compose service, LiveKit keys in env sample, runbook updates.

**Must not touch:** Egress (32); whisper model baked into image by default (optional later).

## Deliverable

- [x] `packages/media-intelligence/Dockerfile` (stub ASR default binary)
- [x] Compose `media-intelligence` on `:8091` under profile `media`
- [x] Generated LiveKit `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` wired into LiveKit service + `.env.example`
- [x] `pnpm media:up` / docs for start + `MEDIA_INTELLIGENCE_URL`

## Done when

`pnpm media:up` brings LiveKit + media-intelligence; `curl localhost:8091/health` OK; API can point at both via env.
