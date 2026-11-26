# 46 — Notes LLM hardening + honest status

**Epic:** W5 — Intelligence depth  
**Chunk:** Notes  
**Layer:** rust ∥ api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** 40  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

`call_openai_compatible` (`notes.rs:306`) is fragile: minimal JSON-only prompt with no schema, no timeout on the request, no retry, and a fresh `reqwest::Client` per call. LLM failure **silently** degrades to extractive output (`notes.rs:297`) that the caller can't distinguish from real LLM Notes.

1. Request/response **schema validation** for the LLM JSON (arrays, types) instead of string trimming.
2. Configured timeout + bounded **retry with backoff** on the chat call.
3. Honest status: when the LLM path fails and extractive is used, record the fallback (e.g. `notesGenerateStatus` stays `ready` but a `notesGenerationMethod: extractive|llm` field persists) so the UX can label it.
4. `runNotesJob` (`run-notes-job.ts:45`) already writes body + status; extend to carry the method field through.

**Owns:** prompt/schema, reqwest client + retries, method field in Notes Document fields, UI label for method.

**Must not touch:** extractive template heuristics (**48**); cues (45); hosting/ownership (47).

## Deliverable

- [ ] Schema-validated LLM contract; parse errors retried then surfaced
- [ ] Timeout + retry with backoff on `chat/completions`
- [ ] `notesGenerationMethod` on the Notes Document; UI shows “LLM” vs “Extractive”
- [ ] Tests: LLM down → retry → honest fallback status; malformed JSON path

## Done when

With a flaky/absent LLM endpoint, Notes still arrive as `ready` but are labeled extractive — no silent pretend-LLM output and no unbounded hang.