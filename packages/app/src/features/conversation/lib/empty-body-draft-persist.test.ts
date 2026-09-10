import assert from "node:assert/strict";
import { test } from "node:test";
import { decideDraftPersistAction } from "./empty-body-draft-persist.js";

test("empty body with draft attachments upserts instead of delete", () => {
  assert.equal(
    decideDraftPersistAction({
      bodyEmpty: true,
      draftId: "draft-1",
      draftAttachmentsCount: 1,
    }),
    "upsert",
  );
});

test("empty body with no attachments deletes the draft", () => {
  assert.equal(
    decideDraftPersistAction({
      bodyEmpty: true,
      draftId: "draft-1",
      draftAttachmentsCount: 0,
    }),
    "delete",
  );
});

test("non-empty body upserts", () => {
  assert.equal(
    decideDraftPersistAction({
      bodyEmpty: false,
      draftId: "draft-1",
      draftAttachmentsCount: 0,
    }),
    "upsert",
  );
});

test("empty body with no draft id is a noop", () => {
  assert.equal(
    decideDraftPersistAction({
      bodyEmpty: true,
      draftId: null,
      draftAttachmentsCount: 2,
    }),
    "noop",
  );
});
