import { expect, test } from "@playwright/test";
import { gotoStory, SELECTORS, STORIES, waitForLayout } from "./helpers";

test.describe("Notes + timed-cue — happy-path screenshots", () => {
  test("Recording Notes ready shows Open and Regenerate", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.recordingNotesReady,
      SELECTORS.recordingNotesPanel,
    );
    await waitForLayout(page);
    await expect(page.getByRole("button", { name: "Open notes" })).toBeVisible();
    await expect(page.locator(SELECTORS.recordingNotesPanel)).toHaveScreenshot(
      "recording-notes-ready.png",
    );
    runtime.assertClean();
  });

  test("Timed-cue cite renders in Notes preview", async ({ page }) => {
    const runtime = await gotoStory(page, STORIES.timedCuePreview, SELECTORS.timedCuePreview);
    await waitForLayout(page);
    await expect(page.getByText("1:12")).toBeVisible();
    await expect(page.locator(SELECTORS.timedCuePreview)).toHaveScreenshot(
      "timed-cue-preview.png",
    );
    runtime.assertClean();
  });
});
