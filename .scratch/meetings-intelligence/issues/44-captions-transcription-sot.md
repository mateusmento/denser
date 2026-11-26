# 44 — Captions → Transcription SoT

**Epic:** W5 — Intelligence depth  
**Chunk:** Transcription  
**Layer:** api ∥ rust  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md) · [LIVE-CAPTIONS-POLICY.md](../../../docs/LIVE-CAPTIONS-POLICY.md)  
**Status:** open  
**Blocked by:** 43  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

`transcription_source` already has `livekit_captions` (`schema/transcription.ts:19`) but nothing ever writes it, and `markTranscriptionReady` hardcodes the default `"whisper"` (`repository.ts:178`). Flip the deferred policy item: when a meeting is `transcribe`-on **without** audio egress (or when STT is the only plane), persist live captions as the Transcription SoT.

1. Stream **stable cues** from the STT agent into a `transcription` row with `source = livekit_captions` (reuse the async job shape from **42**).
2. `markTranscriptionReady` must accept the real source from the provider instead of defaulting to `"whisper"`.
3. Meeting/Recording path links the row exactly as whisper does today (`post-meeting-jobs.ts:61`).
4. Update NOTS-TRANSCRIPTION-MEETINGS invariant 4 + LIVE-CAPTIONS-POLICY: captions can be SoT when no audio plane exists.

**Owns:** captions→cues writer, source truth, mapper/contracts, policy doc.

**Must not touch:** Notes (45–48); audio-only egress default (whisper stays preferred when audio exists).

## Deliverable

- [ ] Captions persist as `Transcription` (`source=livekit_captions`, debounced stable cues)
- [ ] `markTranscriptionReady` no longer hardcodes `"whisper"`
- [ ] Meeting with STT but no audio → ready transcription linked to meeting
- [ ] Tests: captions path, source attribution; e2e without audio egress

## Done when

A meeting with STT **and** no audio egress yields a ready Transcription with `source = livekit_captions`, and the UI shows the same cue facilities as whisper.