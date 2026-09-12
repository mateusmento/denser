import assert from "node:assert/strict";
import { test } from "node:test";
import { createHttpTranscriptionProvider } from "./http-transcription-provider.js";

test("http transcription provider maps segments and throws on non-OK", async () => {
  const provider = createHttpTranscriptionProvider("http://mi.test", async (input) => {
    assert.equal(String(input), "http://mi.test/v1/transcribe");
    return new Response(
      JSON.stringify({
        segments: [{ cueId: "00000000-0000-4000-8000-0000000000b1", start: 0, end: 1, text: "Hi" }],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

  const result = await provider.transcribe({
    recordingArtifactId: "00000000-0000-4000-8000-000000000001" as never,
    storageKey: "k",
    mimeType: "audio/webm",
  });
  assert.equal(result.segments[0]?.text, "Hi");

  const failing = createHttpTranscriptionProvider("http://mi.test", async () => {
    return new Response("nope", { status: 503 });
  });
  await assert.rejects(
    () =>
      failing.transcribe({
        recordingArtifactId: "00000000-0000-4000-8000-000000000001" as never,
        storageKey: "k",
        mimeType: "audio/webm",
      }),
    /503/,
  );
});

test("http transcription provider forwards resolved audioUrl", async () => {
  let body = "";
  const provider = createHttpTranscriptionProvider("http://mi.test", {
    resolveAudioUrl: async (key) => `https://blobs.test/${key}`,
    fetchImpl: async (_input, init) => {
      body = String(init?.body ?? "");
      return new Response(JSON.stringify({ segments: [] }), { status: 200 });
    },
  });

  await provider.transcribe({
    recordingArtifactId: "00000000-0000-4000-8000-000000000001" as never,
    storageKey: "uploads/a.webm",
    mimeType: "audio/webm",
  });
  assert.match(body, /"audioUrl":"https:\/\/blobs\.test\/uploads\/a\.webm"/);
});
