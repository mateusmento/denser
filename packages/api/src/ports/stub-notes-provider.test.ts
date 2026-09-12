import assert from "node:assert/strict";
import { test } from "node:test";
import type { TranscriptionId } from "@denser/contracts";
import { stubNotesProvider } from "./stub-notes-provider.js";

test("stub notes provider returns default template sections", async () => {
  const result = await stubNotesProvider.generate({
    transcriptionId: "00000000-0000-4000-8000-000000000099" as TranscriptionId,
    segments: [
      {
        cueId: "00000000-0000-4000-8000-000000000001",
        start: 0,
        end: 1000,
        text: "Hello team.",
      },
    ],
  });

  assert.equal(result.title, "Meeting notes");
  const texts = JSON.stringify(result.body);
  assert.match(texts, /Hello team/);
  assert.match(texts, /timedCue/);
  assert.match(texts, /Key points/);
  assert.match(texts, /Takeaways/);
  assert.match(texts, /Decisions/);
  assert.match(texts, /Actions/);
});
