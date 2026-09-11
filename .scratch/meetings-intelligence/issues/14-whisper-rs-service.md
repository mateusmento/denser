# 14 — Rust media-intelligence service (whisper-rs)

**Epic:** W2 — Intelligence core  
**Chunk:** ASR  
**Layer:** rust  
**Domain:** [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md)  
**Status:** open  
**Blocked by:** None (∥ 10–13)  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

Scaffold Rust service with whisper-rs; HTTP/internal API: audio/blob ref → segments with cueIds. Local/dev runbook.

**Owns:** New crate/service in monorepo (or packages/media-intelligence).

**Must not touch:** Node UI; Notes LLM (separate later endpoint OK in same service).

## Deliverable

- [ ] Crate + whisper-rs integration
- [ ] Timed segments + cueId assignment
- [ ] README: how to run locally
- [ ] Health check

## App / API

_N/A_ (adapter in 15)
