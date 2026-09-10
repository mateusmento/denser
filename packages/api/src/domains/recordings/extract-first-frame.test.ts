import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { test } from "node:test";
import { extractFirstFrameJpeg } from "./extract-first-frame.js";
import { recordingThumbnailStorageKey } from "./thumbnail-key.js";

test("recordingThumbnailStorageKey appends .thumb.jpg", () => {
  assert.equal(
    recordingThumbnailStorageKey("space/abc-video.webm"),
    "space/abc-video.webm.thumb.jpg",
  );
});

test("extractFirstFrameJpeg returns JPEG bytes when ffmpeg run succeeds", async () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const result = await extractFirstFrameJpeg(new Uint8Array([1, 2, 3]), {
    run: async (_file, args) => {
      const out = args[args.length - 1]!;
      await writeFile(out, jpeg);
      return { stdout: "", stderr: "" };
    },
  });
  assert.deepEqual(result, jpeg);
});

test("extractFirstFrameJpeg returns null when ffmpeg run fails", async () => {
  const result = await extractFirstFrameJpeg(new Uint8Array([1]), {
    run: async () => {
      throw new Error("ffmpeg: not found");
    },
  });
  assert.equal(result, null);
});
