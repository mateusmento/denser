import { expect, test } from "@playwright/test";
import { gotoStory, SELECTORS, STORIES, waitForLayout } from "./helpers";

test.describe("Meeting lobby — happy-path screenshots", () => {
  test("Idle host lobby shows Start meeting", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.meetingLobbyIdleHost,
      SELECTORS.meetingLobbyPanel,
    );
    await waitForLayout(page);
    await expect(page.getByRole("button", { name: "Start meeting" })).toBeVisible();
    await expect(page.locator(SELECTORS.meetingLobbyPanel)).toHaveScreenshot(
      "meeting-lobby-idle-host.png",
    );
    runtime.assertClean();
  });

  test("Live open lobby shows Join and attendee chips", async ({ page }) => {
    const runtime = await gotoStory(
      page,
      STORIES.meetingLobbyLiveOpen,
      SELECTORS.meetingLobbyPanel,
    );
    await waitForLayout(page);
    await expect(page.getByRole("button", { name: "Join" })).toBeVisible();
    await expect(page.getByText("Alice")).toBeVisible();
    await expect(page.locator(SELECTORS.meetingLobbyPanel)).toHaveScreenshot(
      "meeting-lobby-live-open.png",
    );
    runtime.assertClean();
  });
});
