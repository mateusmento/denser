import assert from "node:assert/strict";
import { test } from "node:test";
import { attachmentPreviewKind } from "./attachment-preview-kind.js";

test("attachmentPreviewKind maps mime families", () => {
  assert.equal(attachmentPreviewKind("image/png"), "image");
  assert.equal(attachmentPreviewKind("video/webm"), "video");
  assert.equal(attachmentPreviewKind("audio/mpeg"), "audio");
  assert.equal(attachmentPreviewKind("application/pdf"), "file");
});
