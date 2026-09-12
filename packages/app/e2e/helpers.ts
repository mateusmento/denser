import { expect, type Locator, type Page } from "@playwright/test";

export const STORIES = {
  cameraEditorOn: "features-conversation-videorecordingcameraeditor--webcam-overlay-on",
  cameraEditorEdit: "features-conversation-videorecordingcameraeditor--webcam-overlay-edit-mode",
  cameraEditorOff: "features-conversation-videorecordingcameraeditor--webcam-overlay-off",
  cameraEditorToggle: "features-conversation-videorecordingcameraeditor--toggle-overlay-edit-mode",
  dialogWebcamOn: "features-conversation-videorecordingsetupdialog--setup-webcam-on",
  dialogWebcamOff: "features-conversation-videorecordingsetupdialog--setup-webcam-off",
  dialogToggle: "features-conversation-videorecordingsetupdialog--toggle-webcam-overlay",
  dialogCombined: "features-conversation-videorecordingsetupdialog--combined-screen-and-webcam",
  dialogCombinedEdit: "features-conversation-videorecordingsetupdialog--combined-overlay-edit-mode",

  filesPaneReady: "features-conversation-conversationfilespane--ready-grid",
  messageAttachmentsMixed: "features-conversation-messageattachmentlist--mixed-strip",
  messageRecordingDefault: "features-conversation-messagerecordingtile--default-badges",
  messageRecordingZero: "features-conversation-messagerecordingtile--zero-badges",
  videoAttachmentOpen: "features-conversation-videoattachmentplayerdialog--open",

  publicShareLoading: "features-public-share-publicsharesurface--loading",
  publicShareNotFound: "features-public-share-publicsharesurface--not-found",
  publicShareRecording: "features-public-share-publicsharesurface--recording",
  publicShareRecordingAnonymous:
    "features-public-share-publicsharesurface--recording-anonymous-read-only",
  publicShareSpace: "features-public-share-publicsharesurface--space",

  recordingCommentsEmpty: "features-recording-recordingcommentspanel--empty",
  recordingCommentsFilled: "features-recording-recordingcommentspanel--filled",
  recordingCommentsAnonymous:
    "features-recording-recordingcommentspanel--anonymous-read-only",
  recordingReactionsEmpty: "features-recording-recordingreactions--empty",
  recordingReactionsFilled: "features-recording-recordingreactions--with-aggregates",
  recordingReactionsAnonymous:
    "features-recording-recordingreactions--anonymous-read-only",
  recordingSurfaceReady: "features-recording-recordingsurface--ready",
  recordingSurfaceError: "features-recording-recordingsurface--error",
  recordingShellEmpty: "features-recording-recordingviewshell--empty-slots",
  recordingShellFilled: "features-recording-recordingviewshell--filled-slots",
  recordingWatchReady: "features-recording-recordingwatchdialog--ready",
  recordingWatchError: "features-recording-recordingwatchdialog--error",

  meetingLobbyIdleHost: "features-meeting-meetinglobbypanel--idle-host",
  meetingLobbyLiveOpen: "features-meeting-meetinglobbypanel--live-open",
  meetingHistoryReady: "features-meeting-meetinghistorypanel--ready",
  meetingInCallSpeaker: "features-meeting-meetingincallpanel--speaker",
  recordingNotesReady: "features-recording-recordingnotespanel--ready",
  timedCuePreview: "modules-rich-text-timedcue--preview-cite",

  videoPlayerDefault: "modules-media-videoplayer--default",
  spaceTileRecording: "modules-spaces-spaceartifacttile--recording",
  spaceTileMeetingRoom: "modules-spaces-spaceartifacttile--meeting-room",
  spaceTilePublicFacing: "modules-spaces-spaceartifacttile--public-facing",
  spaceSharingUnpublished: "modules-spaces-spacesharingpanel--unpublished",
  spaceSharingPublished: "modules-spaces-spacesharingpanel--published",
  workspaceCreateDefault: "modules-workspace-workspacecreatemenu--default",
} as const;

export const SELECTORS = {
  cameraEditorPreview: "[data-slot='video-recording-camera-editor-preview']",
  cameraEditorBbox: "[data-slot='video-recording-camera-editor-bbox']",
  cameraEditorHover: "[data-slot='video-recording-camera-editor-hover']",
  overlayToggle: "[data-slot='video-recording-overlay-toggle']",
  setupDialog: "[data-slot='video-recording-setup-dialog']",
  webcamToggle: "[data-slot='video-recording-webcam-toggle']",
  screenToggle: "[data-slot='video-recording-screen-toggle']",
  settingsTrigger: "[data-slot='video-recording-settings-trigger']",
  avatarFallback: "[data-slot='video-recording-avatar-fallback']",

  filesPane: "[data-slot='conversation-files-pane']",
  messageAttachments: "[data-slot='message-attachments']",
  messageRecordingTile: "[data-slot='message-recording-tile']",
  videoAttachmentDialog: "[data-slot='video-attachment-player-dialog']",
  publicShareSurface: "[data-slot='public-share-surface']",
  publicShareSignIn: "[data-slot='public-share-sign-in']",
  recordingComments: "[data-slot='recording-comments-panel']",
  recordingCommentsSignIn: "[data-slot='recording-comments-sign-in']",
  recordingReactions: "[data-slot='recording-reactions']",
  recordingSurface: "[data-slot='recording-surface']",
  recordingShell: "[data-slot='recording-view-shell']",
  recordingWatchDialog: "[data-slot='recording-watch-dialog']",
  meetingLobbyPanel: "[data-slot='meeting-lobby-panel']",
  meetingHistoryPanel: "[data-slot='meeting-history-panel']",
  meetingInCallPanel: "[data-slot='meeting-in-call-panel']",
  recordingNotesPanel: "[data-slot='recording-notes-panel']",
  timedCuePreview: "[data-slot='timed-cue-preview']",
  videoPlayer: "[data-slot='video-player']",
  spaceArtifactTile: "[data-slot='space-artifact-tile']",
  spaceSharing: "[data-slot='space-sharing']",
} as const;

export async function gotoStory(page: Page, id: string, waitSelector: string) {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await page.waitForSelector(waitSelector, { state: "attached" });
  const waitTarget = page.locator(waitSelector).first();
  await waitTarget.waitFor({ state: "visible", timeout: 5_000 }).catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "* { caret-color: transparent !important; }" });

  return {
    assertClean() {
      const meaningful = errors.filter(
        (message) =>
          !message.includes("Failed to load resource") &&
          !message.includes("net::ERR_") &&
          !message.includes("ERR_ADDRESS_UNREACHABLE"),
      );
      expect(meaningful, meaningful.join("\n")).toEqual([]);
    },
  };
}

export async function waitForLayout(page: Page) {
  await page.waitForTimeout(150);
}

export async function waitForImages(root: Locator) {
  await root.evaluate(async (el) => {
    const images = [...el.querySelectorAll("img")].filter(
      (img): img is HTMLImageElement => img instanceof HTMLImageElement,
    );
    await Promise.all(
      images.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.addEventListener("load", () => resolve(), { once: true });
              img.addEventListener("error", () => resolve(), { once: true });
            }),
      ),
    );
  });
}

export function videoMask(page: Page) {
  return [page.locator("video")];
}
