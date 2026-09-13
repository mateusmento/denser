# 41 — Wire live captions strip

**Epic:** W3 polish  
**Chunk:** Captions  
**Layer:** app  
**Domain:** [LIVE-CAPTIONS-POLICY.md](../../../docs/LIVE-CAPTIONS-POLICY.md)  
**Status:** done  
**Blocked by:** 24 · 06  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Issue 24 shipped the strip + SoT policy, but `liveCaptionsEnabled` / `liveCaptionText` are never set. Wire ephemeral captions for in-call UX when `VITE_LIVE_CAPTIONS_UX=1`.

Self-hosted LiveKit has no STT out of the box. Use **browser Web Speech API** for the local participant (live UX only — not Transcription SoT). Document that LiveKit Agents STT can replace this later.

**Owns:** composable + session view fields + env example note.

**Must not touch:** persisting captions as Transcription.

## Deliverable

- [x] `useLiveCaptions` (Web Speech) when flag on + mic on + connected
- [x] Pass text into `MeetingInCallPanelView`
- [x] Docs: flag + browser STT caveat in LIVE-CAPTIONS-POLICY / LIVEKIT-LOCAL

## Done when

With `VITE_LIVE_CAPTIONS_UX=1`, speaking into the mic updates the in-call captions strip (Chrome/Edge).
