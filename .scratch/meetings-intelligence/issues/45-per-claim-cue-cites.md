# 45 — Per-claim cue cites in Notes

**Epic:** W5 — Intelligence depth  
**Chunk:** Notes  
**Layer:** rust ∥ app ∥ api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** 40 · 18  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Today only the **first** transcript cue is cited (`first_cue_cite`, `notes.rs:66`); bullets / takeaways / decisions / actions carry no supporting cue, and the LLM cannot control where cites land — falling short of the glossary's "cites cues via TipTap timed-cue".

1. Change the LLM contract so each section item may carry a supporting `cueId` (prompt + JSON schema in `notes.rs:306`).
2. Validate returned cueIds against the transcription; drop/flag unknown ids instead of breaking the doc.
3. Build TipTap with a `timedCue` cite on each citing bullet (`tip_tap_from_llm`, `notes.rs:243`), reusing the existing frontend node (`RichTextTimedCue.vue`, seek bridge).
4. Extractive path (`extractive_notes`, `notes.rs:165`): each bullet cites its source cue (not just the first).

**Owns:** LLM prompt + schema, TipTap assembly, cueId validation, extractive citation.

**Must not touch:** transcription jobs; captions SoT; Notes hosting/ownership (47).

## Deliverable

- [ ] LLM returns per-item `cueId` citations; validated against segments
- [ ] `timedCue` embedded on citing bullets (LLM + extractive)
- [ ] Unknown/missing cueIds handled gracefully (missing state renders, doesn't error)
- [ ] Tests: JSON with cites, invalid cueIds, extractive citations; update e2e + visual spec

## Done when

Notes bullets cite their supporting cues; clicking a cite seeks the recording; malformed cueIds never break the document.