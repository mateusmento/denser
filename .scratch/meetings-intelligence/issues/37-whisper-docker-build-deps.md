# 37 — Fix whisper Docker build (libclang / cmake)

**Epic:** W4 dogfood  
**Chunk:** ops  
**Layer:** ops  
**Domain:** [ADR 0003](../../../docs/adr/0003-recording-media-intelligence-rust.md)  
**Status:** done  
**Blocked by:** 31 · 33  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

`docker compose build --build-arg FEATURES=whisper media-intelligence` failed: bindgen could not find **libclang**. Install clang/cmake/build-essential in the builder image and ffmpeg/libstdc++ in runtime.

**Owns:** [`packages/media-intelligence/Dockerfile`](../../../packages/media-intelligence/Dockerfile) + rebuild docs.

## Deliverable

- [x] Builder installs clang, libclang-dev, cmake, build-essential
- [x] Runtime installs ffmpeg + libstdc++6
- [x] README / LIVEKIT-LOCAL document whisper rebuild + `/health` check

## Done when

`FEATURES=whisper` image builds; `/health` reports `whisperFeature: true`.
