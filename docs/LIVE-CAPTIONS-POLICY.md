# Live captions vs Transcription SoT

**Decision:** LiveKit (or other) **live captions** power in-call UX only. Finished Meeting / Recording **Transcription** for Notes prefers **whisper-rs** on captured audio/Recording ([ADR 0003](../adr/0003-recording-media-intelligence-rust.md)).

## Flag

- App: `VITE_LIVE_CAPTIONS_UX=1` shows the in-call captions strip (`data-slot="meeting-live-captions"`).
- Implementation (issue 41): **browser Web Speech API** for the local mic while connected (Chrome/Edge). Not shared to remotes; not Transcription SoT.
- Experiment only: persisting captions as Transcription with `source=livekit_captions` stays **off** unless an explicit API flag is added later — do not replace the whisper path.

## Product

| Path | Role |
| --- | --- |
| Live captions | Ephemeral readability during the call |
| whisper-rs Transcription | Cue-stable SoT for seek + Notes |
