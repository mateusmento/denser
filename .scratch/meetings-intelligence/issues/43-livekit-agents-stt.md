# 43 — LiveKit Agents STT (server-side captions)

**Epic:** W5 — Intelligence depth  
**Chunk:** Captions / STT  
**Layer:** rust ∥ ops ∥ app  
**Domain:** [LIVE-CAPTIONS-POLICY.md](../../../docs/LIVE-CAPTIONS-POLICY.md) · [LIVEKIT-LOCAL.md](../../../docs/LIVEKIT-LOCAL.md)  
**Status:** open  
**Blocked by:** 41 · 33 · 24  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Live captions today are **browser Web Speech** only (`useLiveCaptions.ts`) — ephemeral and local to the speaking participant. Bring STT into the room with a self-hosted **LiveKit Agents** worker so captions are server-side and visible to every participant, independent of browser support.

1. Self-hosted STT agent (VAD + STT model) that joins the room, transcribes tracks.
2. Captions broadcast to all in-call clients; new in-call strip data path (replaces/augments Web Speech under a flag).
3. Compose wiring so `docker compose up livekit-agents` runs the worker; document in LIVEKIT-LOCAL.
4. Keep `VITE_LIVE_CAPTIONS_UX` gating; Web Speech stays as fallback when no agent is deployed.

**Owns:** STT agent container + agent code, caption data path, compose/env + runbook.

**Must not touch:** persisting captions as Transcription SoT (**44**); Notes; egress.

## Deliverable

- [ ] LiveKit Agents STT worker in compose (`livekit-agents` service)
- [ ] Transcript events → caption strip for all participants
- [ ] Web Speech fallback when agent absent
- [ ] Docs: LIVE-CAPTIONS-POLICY + LIVEKIT-LOCAL updated

## Done when

With the agents compose up, every participant sees server-side captions in the in-call strip (no browser SpeechRecognition dependency).