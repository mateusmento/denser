import assert from "node:assert/strict";
import { test } from "node:test";
import type { ArtifactId, ClientId, CommentAuthorDto, UserId } from "@denser/contracts";
import { createCommentService } from "./service.js";
import { createInMemoryCommentRepository } from "./testing.js";

const RECORDING = "00000000-0000-4000-8000-000000000001" as ArtifactId;
const OTHER = "00000000-0000-4000-8000-000000000002" as ArtifactId;
const ALICE = "00000000-0000-4000-8000-00000000000a" as UserId;
const CLIENT_A = "00000000-0000-4000-8000-0000000000aa" as ClientId;
const CLIENT_B = "00000000-0000-4000-8000-0000000000bb" as ClientId;

function tipTap(text: string) {
  return {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text }] }],
  };
}

async function stubAuthors(userIds: readonly UserId[]) {
  return new Map<UserId, CommentAuthorDto>(
    userIds.map((id) => [id, { id, name: id === ALICE ? "Alice" : "User" }]),
  );
}

function makeHarness(access: (parentId: ArtifactId) => boolean = () => true) {
  const { repo, rows } = createInMemoryCommentRepository();
  const service = createCommentService({
    repo,
    access: async (_userId, parentKind, parentId) =>
      parentKind === "recording" && access(parentId),
    loadAuthors: stubAuthors,
  });
  return { service, rows };
}

test("postComment creates a comment for recording parent", async () => {
  const h = makeHarness();
  const result = await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: tipTap("Looks good"),
    clientId: CLIENT_A,
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.comment.parentKind, "recording");
  assert.equal(result.comment.parentId, RECORDING);
  assert.equal(result.comment.displayContent, "Looks good");
  assert.equal(result.comment.authorId, ALICE);
  assert.equal(result.comment.author.name, "Alice");
  assert.equal(result.comment.timeOffsetMs, null);
});

test("postComment stamps timeOffsetMs when provided", async () => {
  const h = makeHarness();
  const result = await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: tipTap("At this moment"),
    clientId: CLIENT_A,
    timeOffsetMs: 12_500,
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.comment.timeOffsetMs, 12_500);
});

test("postComment rejects empty body", async () => {
  const h = makeHarness();
  const result = await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: { type: "doc", content: [{ type: "paragraph" }] },
    clientId: CLIENT_A,
  });
  assert.deepEqual(result, { ok: false, reason: "invalid_comment" });
});

test("postComment is idempotent on clientId", async () => {
  const h = makeHarness();
  const first = await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: tipTap("one"),
    clientId: CLIENT_A,
  });
  const second = await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: tipTap("two"),
    clientId: CLIENT_A,
  });
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  if (!first.ok || !second.ok) return;
  assert.equal(first.comment.id, second.comment.id);
  assert.equal(second.comment.displayContent, "one");
  assert.equal(h.rows.length, 1);
});

test("listComments returns chronological comments for parent", async () => {
  const h = makeHarness();
  await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: tipTap("first"),
    clientId: CLIENT_A,
  });
  await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: tipTap("second"),
    clientId: CLIENT_B,
  });
  await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: OTHER,
    body: tipTap("other"),
    clientId: CLIENT_A,
  });

  const listed = await h.service.listComments(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
  });
  assert.equal(listed.ok, true);
  if (!listed.ok) return;
  assert.deepEqual(
    listed.comments.map((c) => c.displayContent),
    ["first", "second"],
  );
});

test("list/post return not_found without access", async () => {
  const h = makeHarness(() => false);
  assert.deepEqual(
    await h.service.listComments(ALICE, {
      parentKind: "recording",
      parentId: RECORDING,
    }),
    { ok: false, reason: "not_found" },
  );
  assert.deepEqual(
    await h.service.postComment(ALICE, {
      parentKind: "recording",
      parentId: RECORDING,
      body: tipTap("nope"),
      clientId: CLIENT_A,
    }),
    { ok: false, reason: "not_found" },
  );
});

test("postComment allows authenticated opener (Q8)", async () => {
  const h = makeHarness((parentId) => parentId === RECORDING);
  const result = await h.service.postComment(ALICE, {
    parentKind: "recording",
    parentId: RECORDING,
    body: tipTap("from opener"),
    clientId: CLIENT_A,
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.comment.displayContent, "from opener");
});

test("postComment rejects when opener check fails (no anon/guest mutate)", async () => {
  const h = makeHarness(() => false);
  assert.deepEqual(
    await h.service.postComment(ALICE, {
      parentKind: "recording",
      parentId: RECORDING,
      body: tipTap("guest"),
      clientId: CLIENT_A,
    }),
    { ok: false, reason: "not_found" },
  );
});
