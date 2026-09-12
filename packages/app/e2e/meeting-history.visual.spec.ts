import { expect, test } from "@playwright/test";
import { gotoStory, SELECTORS, STORIES, waitForLayout } from "./helpers";

test.describe("Meeting history — happy-path screenshots", () => {
  test("Ready history lists meetings with intelligence placeholders", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.meetingHistoryReady,
      SELECTORS.meetingHistoryPanel,
    );
    await waitForLayout(page);
    await expect(page.getByText("Meeting history")).toBeVisible();
    await expect(page.getByRole("button", { name: "Open recording" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Open notes" })).toBeVisible();
    await expect(page.locator(SELECTORS.meetingHistoryPanel)).toHaveScreenshot(
      "meeting-history-ready.png",
    );
    runtime.assertClean();
  });
});
