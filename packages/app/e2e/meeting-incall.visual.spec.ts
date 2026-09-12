import { expect, test } from "@playwright/test";
import { gotoStory, SELECTORS, STORIES, waitForLayout } from "./helpers";

test.describe("Meeting in-call — happy-path screenshots", () => {
  test("Speaker layout shows featured tile and controls", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.meetingInCallSpeaker,
      SELECTORS.meetingInCallPanel,
    );
    await waitForLayout(page);
    await expect(page.getByRole("button", { name: "Leave meeting" })).toBeVisible();
    await expect(page.getByLabel("Bob, pinned")).toBeVisible();
    await expect(page.locator(SELECTORS.meetingInCallPanel)).toHaveScreenshot(
      "meeting-in-call-speaker.png",
    );
    runtime.assertClean();
  });
});
