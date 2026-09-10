import { expect, test } from "@playwright/test";
import {
  gotoStory,
  SELECTORS,
  STORIES,
  videoMask,
  waitForImages,
  waitForLayout,
} from "./helpers";

test.describe("Recording platform — Files & message tiles", () => {
  test("Files pane ready grid includes recording-ref tile", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.filesPaneReady, SELECTORS.filesPane);
    const pane = page.locator(SELECTORS.filesPane);
    await waitForImages(pane);
    await waitForLayout(page);

    await expect(page.getByText("Recording").first()).toBeVisible();
    await expect(pane).toHaveScreenshot("files-pane-ready-grid.png", {
      mask: videoMask(page),
    });
    runtime.assertClean();
  });

  test("Message attachment strip shows media, recording, and file thumbs", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.messageAttachmentsMixed,
      SELECTORS.messageAttachments,
    );
    const strip = page.locator(SELECTORS.messageAttachments);
    await waitForImages(strip);
    await waitForLayout(page);

    await expect(page.locator(SELECTORS.messageRecordingTile)).toHaveCount(1);
    await expect(strip).toHaveScreenshot("message-attachments-mixed.png", {
      mask: videoMask(page),
    });
    runtime.assertClean();
  });

  test("Message recording tile shows reaction and comment badges", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.messageRecordingDefault,
      SELECTORS.messageRecordingTile,
    );
    const tile = page.locator(SELECTORS.messageRecordingTile);
    await waitForImages(tile);
    await waitForLayout(page);

    await expect(tile).toHaveScreenshot("message-recording-tile-badges.png");
    runtime.assertClean();
  });

  test("Message recording tile without badges", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.messageRecordingZero,
      SELECTORS.messageRecordingTile,
    );
    await waitForLayout(page);

    await expect(page.locator(SELECTORS.messageRecordingTile)).toHaveScreenshot(
      "message-recording-tile-zero.png",
    );
    runtime.assertClean();
  });
});

test.describe("Recording platform — public share & library", () => {
  test("Public share loading", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.publicShareLoading, SELECTORS.publicShareSurface);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.publicShareSurface)).toHaveScreenshot(
      "public-share-loading.png",
    );
    runtime.assertClean();
  });

  test("Public share not found", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.publicShareNotFound, SELECTORS.publicShareSurface);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.publicShareSurface)).toHaveScreenshot(
      "public-share-not-found.png",
    );
    runtime.assertClean();
  });

  test("Public share recording", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.publicShareRecording, SELECTORS.publicShareSurface);
    const surface = page.locator(SELECTORS.publicShareSurface);
    await waitForImages(surface);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.publicShareSignIn)).toBeVisible();
    await expect(surface).toHaveScreenshot("public-share-recording.png", {
      mask: videoMask(page),
    });
    runtime.assertClean();
  });

  test("Public share recording anonymous social gate", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.publicShareRecordingAnonymous,
      SELECTORS.publicShareSurface,
    );
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.publicShareSignIn)).toContainText(
      "Sign in to comment or react",
    );
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
    runtime.assertClean();
  });

  test("Public share space", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.publicShareSpace, SELECTORS.publicShareSurface);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.publicShareSurface)).toHaveScreenshot(
      "public-share-space.png",
    );
    runtime.assertClean();
  });

  test("Space sharing unpublished", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.spaceSharingUnpublished, SELECTORS.spaceSharing);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.spaceSharing)).toHaveScreenshot(
      "space-sharing-unpublished.png",
    );
    runtime.assertClean();
  });

  test("Space sharing published with copy link", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.spaceSharingPublished, SELECTORS.spaceSharing);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.spaceSharing)).toHaveScreenshot(
      "space-sharing-published.png",
    );
    runtime.assertClean();
  });

  test("Library tile recording kind", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.spaceTileRecording, SELECTORS.spaceArtifactTile);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.spaceArtifactTile).first()).toHaveScreenshot(
      "space-tile-recording.png",
    );
    runtime.assertClean();
  });

  test("Library tile public-facing badge affordance", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.spaceTilePublicFacing, SELECTORS.spaceArtifactTile);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.spaceArtifactTile).first()).toHaveScreenshot(
      "space-tile-public-facing.png",
    );
    runtime.assertClean();
  });

  test("Create menu includes Recording", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.workspaceCreateDefault, "#storybook-root");
    await page.getByRole("button", { name: "New" }).click();
    await expect(page.getByRole("menuitem", { name: "Recording" })).toBeVisible();
    await waitForLayout(page);
    await expect(page.getByRole("menu")).toHaveScreenshot("workspace-create-menu-recording.png");
    runtime.assertClean();
  });
});

test.describe("Recording platform — player & watch surfaces", () => {
  test("Shared VideoPlayer presentational", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.videoPlayerDefault, SELECTORS.videoPlayer);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.videoPlayer)).toHaveScreenshot("video-player-default.png", {
      mask: videoMask(page),
    });
    runtime.assertClean();
  });

  test("Video attachment player dialog", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.videoAttachmentOpen,
      SELECTORS.videoAttachmentDialog,
    );
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.videoAttachmentDialog)).toHaveScreenshot(
      "video-attachment-dialog.png",
      { mask: videoMask(page) },
    );
    runtime.assertClean();
  });

  test("Recording watch dialog ready", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.recordingWatchReady, SELECTORS.recordingWatchDialog);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingWatchDialog)).toHaveScreenshot(
      "recording-watch-ready.png",
      { mask: videoMask(page) },
    );
    runtime.assertClean();
  });

  test("Recording watch dialog error", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.recordingWatchError, SELECTORS.recordingWatchDialog);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingWatchDialog)).toHaveScreenshot(
      "recording-watch-error.png",
    );
    runtime.assertClean();
  });

  test("Recording surface ready", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.recordingSurfaceReady, SELECTORS.recordingSurface);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingSurface)).toHaveScreenshot(
      "recording-surface-ready.png",
      { mask: videoMask(page) },
    );
    runtime.assertClean();
  });

  test("Recording surface error", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.recordingSurfaceError, SELECTORS.recordingSurface);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingSurface)).toHaveScreenshot(
      "recording-surface-error.png",
    );
    runtime.assertClean();
  });

  test("Recording view shell empty slots", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.recordingShellEmpty, SELECTORS.recordingShell);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingShell)).toHaveScreenshot(
      "recording-shell-empty.png",
      { mask: videoMask(page) },
    );
    runtime.assertClean();
  });

  test("Recording view shell filled slots", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.recordingShellFilled, SELECTORS.recordingShell);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingShell)).toHaveScreenshot(
      "recording-shell-filled.png",
      { mask: videoMask(page) },
    );
    runtime.assertClean();
  });
});

test.describe("Recording platform — comments & reactions", () => {
  test("Comments panel empty", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.recordingCommentsEmpty, SELECTORS.recordingComments);
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingComments)).toHaveScreenshot(
      "recording-comments-empty.png",
    );
    runtime.assertClean();
  });

  test("Comments panel filled", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.recordingCommentsFilled,
      SELECTORS.recordingComments,
    );
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingComments)).toHaveScreenshot(
      "recording-comments-filled.png",
    );
    runtime.assertClean();
  });

  test("Comments panel anonymous read-only", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.recordingCommentsAnonymous,
      SELECTORS.recordingComments,
    );
    await waitForLayout(page);
    await expect(page.locator(SELECTORS.recordingCommentsSignIn)).toBeVisible();
    await expect(page.getByPlaceholder("Add a comment…")).toHaveCount(0);
    await expect(page.locator(SELECTORS.recordingComments)).toHaveScreenshot(
      "recording-comments-anonymous.png",
    );
    runtime.assertClean();
  });

  test("Reactions empty", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.recordingReactionsEmpty,
      SELECTORS.recordingReactions,
    );
    await waitForLayout(page);
    await expect(page.getByRole("button", { name: "React with 👍" })).toBeVisible();
    await expect(page.locator("#storybook-root")).toHaveScreenshot("recording-reactions-empty.png");
    runtime.assertClean();
  });

  test("Reactions with aggregates", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.recordingReactionsFilled,
      SELECTORS.recordingReactions,
    );
    await waitForLayout(page);
    await expect(page.getByRole("button", { name: /👍/ })).toBeVisible();
    await expect(page.locator("#storybook-root")).toHaveScreenshot(
      "recording-reactions-filled.png",
    );
    runtime.assertClean();
  });

  test("Reactions anonymous read-only", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.recordingReactionsAnonymous,
      SELECTORS.recordingReactions,
    );
    await waitForLayout(page);
    await expect(page.getByRole("button", { name: "React with 👍" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /👍/ })).toBeDisabled();
    await expect(page.locator("#storybook-root")).toHaveScreenshot(
      "recording-reactions-anonymous.png",
    );
    runtime.assertClean();
  });
});
