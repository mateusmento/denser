# 30 — Local LiveKit SFU (compose + env runbook)

**Epic:** W4 — Ops depth (real media plane)  
**Chunk:** LiveKit local  
**Layer:** ops ∥ docs ∥ api env  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md) · [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md)  
**Status:** done  
**Blocked by:** 04 · 25  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md) · [CURRENT.md](../CURRENT.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

In-repo way to run a **self-hosted LiveKit** for dogfood: Docker Compose (or documented `docker run`), `.env.example` keys, short runbook. API already switches off stub when `LIVEKIT_*` is set — this ticket owns **making that path discoverable and repeatable**.

**Owns:** compose/service definition, env sample, docs/runbook, smoke checklist (Start → join → A/V).

**Must not touch:** Real whisper (31); egress implementation (32); product UX redesign.

## Deliverable

- [x] LiveKit service in monorepo compose (or sibling compose file) with `--dev` or generated keys
- [x] `.env.example` documents `LIVEKIT_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET`
- [x] Runbook section (README or `docs/` snippet): start SFU → set env → restart API → Start Meeting → join
- [ ] Smoke: two browser profiles (or two users) join same live Meeting and see/hear tracks _(manual — container verified listening on :7880)_

**Status:** done _(compose + env + runbook; A/V smoke left to dogfood)_

## Out of scope

- Production TURN / multi-node Redis clustering
- LiveKit Cloud as default
- Egress worker (32)
