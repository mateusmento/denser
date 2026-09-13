import assert from "node:assert/strict";
import { test } from "node:test";
import { createHttpNotesProvider } from "./http-notes-provider.js";

test("http notes provider posts segments and returns title/body", async () => {
  const calls: { url: string; body: unknown }[] = [];
  const provider = createHttpNotesProvider("http://mi.test", {
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), body: JSON.parse(String(init?.body ?? "{}")) });
      return new Response(
        JSON.stringify({
          title: "Ship notes",
          body: {
            type: "doc",
            content: [{ type: "paragraph", content: [{ type: "text", text: "hi" }] }],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    },
  });

  const result = await provider.generate({
    transcriptionId: "t1" as never,
    segments: [{ cueId: "c1", start: 0, end: 1, text: "hello" }],
  });

  assert.equal(calls[0]?.url, "http://mi.test/v1/notes");
  assert.deepEqual(calls[0]?.body, {
    transcriptionId: "t1",
    segments: [{ cueId: "c1", start: 0, end: 1, text: "hello" }],
  });
  assert.equal(result.title, "Ship notes");
  assert.equal(result.body.type, "doc");
});

test("http notes provider throws on non-OK", async () => {
  const provider = createHttpNotesProvider("http://mi.test", {
    fetchImpl: async () => new Response("boom", { status: 502 }),
  });
  await assert.rejects(
    () =>
      provider.generate({
        transcriptionId: "t1" as never,
        segments: [],
      }),
    /502/,
  );
});
