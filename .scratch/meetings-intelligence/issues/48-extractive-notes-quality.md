# 48 — Extractive notes quality

**Epic:** W5 — Intelligence depth  
**Chunk:** Notes  
**Layer:** rust  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** 40  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

The no-LLM extractive path (`extractive_notes`, `notes.rs:165`) is low quality: `extractive_bullets`/`keyword_bullets` (`notes.rs:130`) use length filters + substring needles (`"decid"`, `"will ship"`, `"need to"`…) on lowercased text, no dedupe, and prose is the transcript joined verbatim — poor for long meetings.

1. Sentence/segment-level scoring for Key points instead of length + `take(n)` (e.g. frequency + position + cue-weight, dedupe against prose).
2. Replace keyword needles for Decisions/Actions with scored heuristics or a small classifier; fall back to empty + honest “None noted”.
3. Keep the dogfood/CI template deterministic and free of operator copy (existing test at `notes.rs:372`).

**Owns:** extractive internals only.

**Must not touch:** LLM path (46), TipTap shape, transcription.

## Deliverable

- [ ] Scored, deduped Key points / takeaways
- [ ] Decisions / Actions without fragile substring needles
- [ ] Tests: long-transcript fixtures produce non-duplicated, relevant bullets

## Done when

A long transcript yields distinct, relevant bullets (no repeated prose, no “decid” false positives) — measured on a fixture >50 cues.