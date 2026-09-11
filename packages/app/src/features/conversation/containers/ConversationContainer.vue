<script setup lang="ts">
import type { ArtifactId, AttachmentId, CreatePollInput, MessageId, PollOptionId, SpaceId, UserId } from "@denser/contracts";
import { emptyDoc, cloneDoc, type JSONContent, type MentionCandidate } from "@/modules/rich-text";
import { toast } from "@denser/design-system";
import { useQuery } from "@tanstack/vue-query";
import { computed, nextTick, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { apiClient } from "@/lib/api";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { buildPersonRoster, enrichMessageAuthors, personFromUserId } from "@/modules/presence/lib/person-label";
import { defaultChannelComposerView, defaultThreadComposerView } from "../composerActions";
import { useComposerAttachments } from "../composables/useComposerAttachments";
import { useMessageComposerVideoRecording } from "../composables/useMessageComposerVideoRecording";
import { useMessageComposerAudioRecording } from "../composables/useMessageComposerAudioRecording";
import { useConversationFilesSync } from "../composables/useConversationFilesSync";
import { useConversationMessages } from "../composables/useConversationMessages";
import { useConversationPresence } from "../composables/useConversationPresence";
import { useConversationReadState } from "../composables/useConversationReadState";
import { useConversationSync } from "../composables/useConversationSync";
import { useMessageDraftSync } from "../composables/useMessageDraftSync";
import { useThreadMessages } from "../composables/useThreadMessages";
import { channelIntro, conversationMentionItems, schedulePresets } from "../fixtures";
import { useScheduledMessagesSync } from "../composables/useScheduledMessagesSync";
import { useWorkspaceOutboxSync } from "../composables/useWorkspaceOutboxSync";
import { dueAtFromScheduleCommit } from "../lib/schedule-due-at";
import { toScheduledOutboxRowViewFromMessageView } from "../lib/toOutboxRowView";
import { useSpaceMoveTree } from "@/modules/spaces";
import { ApiError } from "@denser/api-client";
import { useRecordingCommentsSync } from "@/features/recording/composables/useRecordingCommentsSync";
import { useRecordingSync } from "@/features/recording/composables/useRecordingSync";
import { useRecordingTranscriptionSync } from "@/features/recording/composables/useRecordingTranscriptionSync";
import { findActiveTranscriptSegmentIndex } from "@/features/recording/lib/active-transcript-segment";
import { commentsToVideoPlayerMarkers } from "@/features/recording/lib/comments-to-markers";
import RecordingCommentsPanel from "@/features/recording/presentationals/RecordingCommentsPanel.vue";
import RecordingTranscriptPanel from "@/features/recording/presentationals/RecordingTranscriptPanel.vue";
import RecordingWatchDialog from "@/features/recording/presentationals/RecordingWatchDialog.vue";
import ChannelHeader from "../presentationals/ChannelHeader.vue";
import ConversationFilesPane from "../presentationals/ConversationFilesPane.vue";
import AudioRecordingBadge from "../presentationals/AudioRecordingBadge.vue";
import ConversationSurface from "../presentationals/ConversationSurface.vue";
import ConversationTimeline from "../presentationals/ConversationTimeline.vue";
import MessageComposer from "../presentationals/MessageComposer.vue";
import VideoRecordingSetupDialog from "../presentationals/VideoRecordingSetupDialog.vue";
import VideoRecordingControlsPopover from "../presentationals/VideoRecordingControlsPopover.vue";
import ThreadPane from "../presentationals/ThreadPane.vue";
import PollInsertDialog from "../presentationals/PollInsertDialog.vue";
import TypingBanner from "../presentationals/TypingBanner.vue";
import DraftsScheduledPanel from "../presentationals/DraftsScheduledPanel.vue";
import RescheduleScheduleDialog from "../presentationals/RescheduleScheduleDialog.vue";
import type {
  ComposerActionId,
  ConversationIntroView,
  ConversationMessageView,
  DraftsScheduledPanelTab,
  ScheduleCommitPayload,
} from "../types";
import type { ScheduledJobId } from "@denser/contracts";

const route = useRoute();
const conversationId = computed(() => route.params.conversationId as ArtifactId);
const outboxPanelOpen = ref(false);
const outboxPanelTab = ref<DraftsScheduledPanelTab>("drafts");
const scheduledEditJobId = ref<ScheduledJobId | null>(null);
const editingScheduleId = ref<ScheduledJobId | null>(null);
const scheduleEditOpen = ref(false);
const watchingRecordingId = ref<ArtifactId | null>(null);
const recordingWatchOpen = computed({
  get: () => watchingRecordingId.value != null,
  set: (open: boolean) => {
    if (!open) watchingRecordingId.value = null;
  },
});
const recordingWatch = useRecordingSync(watchingRecordingId);
const recordingDialogRef = ref<{ seekTo: (seconds: number) => void } | null>(null);
const recordingPlayheadSeconds = ref(0);
const { user, isAuthenticated } = useAuthSession();
const canRequestRecordingTranscript = computed(
  () => isAuthenticated.value && recordingWatch.view.value.state === "ready",
);
const {
  view: recordingCommentsView,
  draft: recordingCommentsDraft,
  stampAtPlayhead: recordingStampAtPlayhead,
  post: postRecordingComment,
  reload: reloadRecordingComments,
} = useRecordingCommentsSync(watchingRecordingId, {
  playheadSeconds: recordingPlayheadSeconds,
});
const {
  view: recordingTranscriptView,
  request: requestRecordingTranscript,
  reload: reloadRecordingTranscript,
} = useRecordingTranscriptionSync(watchingRecordingId, canRequestRecordingTranscript);

const recordingMarkers = computed(() =>
  commentsToVideoPlayerMarkers(recordingCommentsView.value.comments),
);
const recordingActiveSegmentIndex = computed(() =>
  findActiveTranscriptSegmentIndex(
    recordingTranscriptView.value.segments,
    recordingPlayheadSeconds.value,
  ),
);

function openRecording(recordingId: string) {
  watchingRecordingId.value = recordingId as ArtifactId;
}

function onRecordingReact(emoji: string) {
  recordingWatch.toggleReaction(emoji).catch(() => undefined);
}

function onRecordingTranscriptRetry() {
  if (recordingTranscriptView.value.state === "failed") {
    requestRecordingTranscript();
    return;
  }
  reloadRecordingTranscript();
}

function onRecordingSeek(seconds: number) {
  recordingDialogRef.value?.seekTo(seconds);
}

function onRecordingTimeupdate(seconds: number) {
  recordingPlayheadSeconds.value = seconds;
}


const conversationTitle = ref("");
const conversationSync = useConversationSync(conversationId);
conversationSync.bindComposeTitle(conversationTitle);

const workspaceMembersQuery = useQuery({
  queryKey: computed(() => ["conversation-roster", conversationId.value] as const),
  enabled: computed(() => conversationId.value != null),
  queryFn: async () => {
    const { conversation } = await apiClient.getConversation(conversationId.value!);
    const rootSpaceId = conversation.rootSpaceId;
    if (!rootSpaceId) {
      return {
        members: [],
        rootSpaceId: null as SpaceId | null,
        scheduleTimezone: conversation.scheduleTimezone ?? null,
      };
    }
    const detail = await apiClient.getSpace(rootSpaceId);
    return {
      members: detail.assignableMembers ?? detail.members,
      rootSpaceId,
      scheduleTimezone: conversation.scheduleTimezone ?? null,
    };
  },
});

const readState = useConversationReadState(conversationId, {
  rootSpaceId: computed(() => workspaceMembersQuery.data.value?.rootSpaceId ?? null),
});

const scheduledSync = useScheduledMessagesSync(conversationId);
const workspaceOutbox = useWorkspaceOutboxSync(
  computed(() => workspaceMembersQuery.data.value?.rootSpaceId ?? null),
);

const conversationDraftRows = computed(() =>
  workspaceOutbox.drafts.value.filter((draft) => draft.conversationId === conversationId.value),
);

const conversationScheduledRows = computed(() =>
  scheduledSync.schedules.value
    .filter((entry) => entry.isMine)
    .map((entry) =>
      toScheduledOutboxRowViewFromMessageView(
        entry,
        conversationTitle.value || conversationSync.headerView.value.title,
        conversationId.value,
      ),
    ),
);

const outboxBadgeCount = computed(
  () => conversationDraftRows.value.length + conversationScheduledRows.value.length,
);

const scheduledEditEntry = computed(() =>
  scheduledSync.schedules.value.find((entry) => entry.id === scheduledEditJobId.value),
);

const messagesSync = useConversationMessages(conversationId, {
  openAnchor: computed(() => readState.openAnchor.value),
});
const timelineEdgeResetKey = computed(() => {
  const messages = messagesSync.messages.value;
  return [
    conversationId.value,
    messages[0]?.id,
    messages[messages.length - 1]?.id,
    messages.length,
    messagesSync.atStartOfHistory.value,
  ] as const;
});
const timelineRef = ref<InstanceType<typeof ConversationTimeline> | null>(null);
const pendingUnreadScroll = ref<MessageId | null>(null);

watch(
  () => readState.sessionDividerId.value,
  (messageId) => {
    if (messageId) pendingUnreadScroll.value = messageId;
  },
);

watch(
  () => [messagesSync.isLoading.value, pendingUnreadScroll.value] as const,
  async ([loading, target]) => {
    if (loading || !target) return;
    pendingUnreadScroll.value = null;
    await nextTick();
    requestAnimationFrame(() => {
      timelineRef.value?.scrollToMessage(target, { align: "center" });
    });
  },
);

const presence = useConversationPresence(conversationId, {
  members: computed(() => workspaceMembersQuery.data.value?.members ?? []),
  messages: computed(() => messagesSync.messages.value),
});

const channelDraft = ref<JSONContent>(emptyDoc());
const pollDialogOpen = ref(false);
const filesPaneOpen = ref(false);
const deletingFileId = ref<string | null>(null);
const threadDraft = ref<JSONContent>(emptyDoc());
const activeThreadId = ref<MessageId | null>(null);

const threadParent = computed(() =>
  activeThreadId.value
    ? messagesSync.messages.value.find((message) => message.id === activeThreadId.value)
    : undefined,
);

const threadSync = useThreadMessages(conversationId, activeThreadId, threadParent);

const mentionItems = ref<MentionCandidate[]>([]);
const editingMessageId = ref<MessageId | null>(null);
const editingInThread = ref(false);

const channelDraftSync = useMessageDraftSync(conversationId, () => null, {
  enabled: () => editingMessageId.value == null || editingInThread.value,
});
const threadDraftSync = useMessageDraftSync(
  conversationId,
  () => activeThreadId.value ?? undefined,
  {
    enabled: () =>
      activeThreadId.value != null &&
      (editingMessageId.value == null || !editingInThread.value),
  },
);

channelDraftSync.bindDraft(channelDraft);
threadDraftSync.bindDraft(threadDraft);

watch(conversationId, () => {
  activeThreadId.value = null;
  threadDraft.value = emptyDoc();
  outboxPanelOpen.value = false;
  scheduledEditJobId.value = null;
});

watch(
  () => route.query.thread,
  (threadId) => {
    if (typeof threadId === "string") {
      activeThreadId.value = threadId as MessageId;
    }
  },
  { immediate: true },
);

const recordingSurface = ref<"channel" | "thread">("channel");

const channelAttachments = useComposerAttachments({
  conversationId,
  body: channelDraft,
  syncDraftMetadata: (draft) => channelDraftSync.syncServerDraftMetadata(draft),
});

const channelAudioRecording = useMessageComposerAudioRecording({
  stageFiles: (files) => channelAttachments.stageFiles(files),
  disabled: () => !conversationId.value,
});

const filesSync = useConversationFilesSync(conversationId, {
  currentUserId: computed(() => user.value?.id as UserId | undefined),
  enabled: computed(() => filesPaneOpen.value),
  resolveUploaderName: (userId) => {
    const member = workspaceMembersQuery.data.value?.members.find((entry) => entry.userId === userId);
    return member?.name ?? "Someone";
  },
});

const threadAttachments = useComposerAttachments({
  conversationId,
  threadId: activeThreadId,
  body: threadDraft,
  syncDraftMetadata: (draft) => threadDraftSync.syncServerDraftMetadata(draft),
});

const threadAudioRecording = useMessageComposerAudioRecording({
  stageFiles: (files) => threadAttachments.stageFiles(files),
  disabled: () => !conversationId.value || !activeThreadId.value,
});

const videoRecording = useMessageComposerVideoRecording({
  stageRecordingFile: (file) => {
    if (recordingSurface.value === "thread") {
      threadAttachments.stageRecordingFile(file).catch(() => undefined);
      return;
    }
    channelAttachments.stageRecordingFile(file).catch(() => undefined);
  },
  disabled: () => !conversationId.value,
  viewer: () => {
    const currentUser = user.value;
    if (!currentUser) return null;
    const name = currentUser.name?.trim() || currentUser.email?.trim() || "You";
    const member = workspaceMembersQuery.data.value?.members.find(
      (entry) => entry.userId === currentUser.id,
    );
    const displayName = member?.name ?? name;
    const parts = displayName.trim().split(/\s+/).filter(Boolean);
    const initials =
      parts.length === 0
        ? "?"
        : parts.length === 1
          ? parts[0]!.slice(0, 2).toUpperCase()
          : `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
    return { name: displayName, initials };
  },
});

const roster = computed(() =>
  buildPersonRoster(
    workspaceMembersQuery.data.value?.members ?? [],
    [
      ...messagesSync.messages.value,
      ...(threadSync.thread.value?.messages ?? []),
      ...(threadParent.value ? [threadParent.value] : []),
    ],
  ),
);

const displayMessages = computed(() =>
  enrichMessageAuthors(messagesSync.messages.value, roster.value),
);

const displayThread = computed(() => {
  const thread = threadSync.thread.value;
  if (!thread) return null;
  return {
    ...thread,
    parent: {
      ...thread.parent,
      author: personFromUserId(thread.parent.author.id as UserId, roster.value),
    },
    messages: enrichMessageAuthors(thread.messages, roster.value),
  };
});

const channelHeader = computed(() => {
  const viewers = presence.viewers.value;
  return {
    ...conversationSync.headerView.value,
    title: conversationTitle.value || conversationSync.headerView.value.title,
    members: viewers.slice(0, 3),
    presenceLabel: presence.presenceLabel.value,
    extraMemberCount: viewers.length > 3 ? viewers.length - 3 : undefined,
    unreadCount: readState.unreadCount.value,
  };
});

const conversationIntro = computed((): ConversationIntroView | undefined => {
  if (conversationSync.isDirect.value) {
    const title = conversationTitle.value || conversationSync.headerView.value.title;
    if (!title || title === "Loading…") return undefined;
    return {
      kind: "direct",
      title,
      body: `This is the beginning of your direct message history with ${title}.`,
    };
  }

  return channelIntro;
});

const showConversationIntro = computed(
  () =>
    !messagesSync.isLoading.value &&
    !messagesSync.isFetching.value &&
    messagesSync.atStartOfHistory.value &&
    conversationIntro.value != null,
);

const scheduleComposerProps = computed(() => ({
  scheduleUserTimezone: user.value?.timezone ?? null,
  scheduleTimezone: workspaceMembersQuery.data.value?.scheduleTimezone ?? null,
  scheduleTimezoneLabel: workspaceMembersQuery.data.value?.scheduleTimezone ?? null,
  scheduleSchedulerUserId: user.value?.id ?? null,
  scheduleMembers: (workspaceMembersQuery.data.value?.members ?? []).map((member) => ({
    userId: member.userId,
    name: member.name,
    timezone: member.timezone ?? null,
  })),
}));

const channelComposer = computed(() =>
  defaultChannelComposerView({
    schedulePresets,
    sending: messagesSync.isSending.value || messagesSync.isEditing.value || scheduledSync.isScheduling.value,
    failed: messagesSync.failed.value,
    attachments: channelAttachments.view.value,
    isEditing: editingMessageId.value != null && !editingInThread.value,
    isScheduledEditing: scheduledEditJobId.value != null && !scheduledEditEntry.value?.threadId,
    scheduledEditBanner: scheduledEditEntry.value
      ? `Editing scheduled message · sends ${scheduledEditEntry.value.dueAtLabel}`
      : undefined,
    scheduleEnabled: scheduledEditJobId.value == null,
    sendLabel:
      scheduledEditJobId.value != null && !scheduledEditEntry.value?.threadId
        ? "Save"
        : editingMessageId.value != null && !editingInThread.value
          ? "Save"
          : "Send",
    ...scheduleComposerProps.value,
  }),
);

const threadComposer = computed(() =>
  defaultThreadComposerView({
    sending:
      threadSync.isSending.value ||
      messagesSync.isEditing.value ||
      scheduledSync.isScheduling.value,
    failed: threadSync.failed.value,
    attachments: threadAttachments.view.value,
    isEditing: editingMessageId.value != null && editingInThread.value,
    isScheduledEditing:
      scheduledEditJobId.value != null && Boolean(scheduledEditEntry.value?.threadId),
    scheduledEditBanner: scheduledEditEntry.value?.threadId
      ? `Editing scheduled message · sends ${scheduledEditEntry.value.dueAtLabel}`
      : undefined,
    scheduleEnabled: scheduledEditJobId.value == null,
    sendLabel:
      scheduledEditJobId.value != null && scheduledEditEntry.value?.threadId
        ? "Save"
        : editingMessageId.value != null && editingInThread.value
          ? "Save"
          : "Reply",
  }),
);

function findMessage(messageId: string): ConversationMessageView | undefined {
  const fromChannel = messagesSync.messages.value.find((message) => message.id === messageId);
  if (fromChannel) return fromChannel;
  const thread = threadSync.thread.value;
  if (!thread) return undefined;
  if (thread.parent.id === messageId) return thread.parent;
  return thread.messages.find((message) => message.id === messageId);
}

function onMentionSearch(query: string) {
  mentionItems.value = conversationMentionItems(query);
}

function clearEdit() {
  editingMessageId.value = null;
  editingInThread.value = false;
}

function clearScheduledEdit() {
  const wasThread = Boolean(scheduledEditEntry.value?.threadId);
  scheduledEditJobId.value = null;
  if (wasThread) {
    threadAttachments.clearAfterSend();
  } else {
    channelAttachments.clearAfterSend();
  }
}

function beginScheduledEdit(jobId: ScheduledJobId) {
  const entry = scheduledSync.schedules.value.find((item) => item.id === jobId);
  if (!entry) return;

  outboxPanelOpen.value = false;
  clearEdit();
  scheduledEditJobId.value = jobId;

  if (entry.threadId) {
    activeThreadId.value = entry.threadId as MessageId;
    threadDraft.value = cloneDoc(entry.body);
    threadAttachments.seedAttachments(
      entry.attachments.map((attachment) => ({
        id: attachment.id as AttachmentId,
        kind: "blob" as const,
        rootSpaceId: (workspaceMembersQuery.data.value?.rootSpaceId ?? conversationId.value) as SpaceId,
        uploadedBy: (user.value?.id ?? entry.senderId) as UserId,
        originalFilename: attachment.name,
        mimeType: attachment.mimeType,
        url: attachment.url,
        byteSize: attachment.byteSize,
        createdAt: new Date().toISOString(),
        conversationId: conversationId.value,
      })),
    );
    return;
  }

  activeThreadId.value = null;
  channelDraft.value = cloneDoc(entry.body);
  channelAttachments.seedAttachments(
    entry.attachments.map((attachment) => ({
      id: attachment.id as AttachmentId,
      kind: "blob" as const,
      rootSpaceId: (workspaceMembersQuery.data.value?.rootSpaceId ?? conversationId.value) as SpaceId,
      uploadedBy: (user.value?.id ?? entry.senderId) as UserId,
      originalFilename: attachment.name,
      mimeType: attachment.mimeType,
      url: attachment.url,
      byteSize: attachment.byteSize,
      createdAt: new Date().toISOString(),
      conversationId: conversationId.value,
    })),
  );
}

watch(
  () => [route.query.scheduledEdit, scheduledSync.isLoading.value] as const,
  ([scheduledEdit, loading]) => {
    if (loading || typeof scheduledEdit !== "string") return;
    beginScheduledEdit(scheduledEdit as ScheduledJobId);
  },
);

async function onChannelSend() {
  presence.stopTyping();
  if (channelAttachments.hasBlockingUpload.value) return;

  if (scheduledEditJobId.value && !scheduledEditEntry.value?.threadId) {
    try {
      await scheduledSync.update({
        jobId: scheduledEditJobId.value,
        body: channelDraft.value,
        attachmentIds: channelAttachments.collectAttachmentIds(channelDraft.value),
      });
      channelDraft.value = emptyDoc();
      clearScheduledEdit();
      toast("Scheduled message updated");
      void workspaceOutbox.invalidate();
    } catch {
      toast("Couldn't save scheduled message");
    }
    return;
  }

  if (editingMessageId.value && !editingInThread.value) {
    try {
      await messagesSync.edit(editingMessageId.value, channelDraft.value);
      channelDraft.value = emptyDoc();
      clearEdit();
    } catch {
      toast("Couldn't save edit");
    }
    return;
  }

  channelDraftSync.cancelPendingDraftPersist();
  const body = cloneDoc(channelDraft.value);
  const attachmentIds = channelAttachments.collectAttachmentIds(body);
  const attachmentDtos = channelAttachments.collectAttachmentDtos(body);

  try {
    if (conversationSync.isCompose.value) {
      await conversationSync.sendInitialMessage(body);
    } else {
      await messagesSync.send(body, attachmentIds, attachmentDtos);
    }
  } catch {
    toast("Couldn't send message");
    return;
  } finally {
    channelAttachments.clearAfterSend();
  }

  await channelDraftSync.clearDraft(channelDraft);
}

async function onThreadSend() {
  if (threadAttachments.hasBlockingUpload.value) return;

  if (scheduledEditJobId.value && scheduledEditEntry.value?.threadId) {
    try {
      await scheduledSync.update({
        jobId: scheduledEditJobId.value,
        body: threadDraft.value,
        attachmentIds: threadAttachments.collectAttachmentIds(threadDraft.value),
      });
      threadDraft.value = emptyDoc();
      clearScheduledEdit();
      toast("Scheduled message updated");
      void workspaceOutbox.invalidate();
    } catch {
      toast("Couldn't save scheduled message");
    }
    return;
  }

  if (editingMessageId.value && editingInThread.value) {
    try {
      await messagesSync.edit(editingMessageId.value, threadDraft.value);
      threadDraft.value = emptyDoc();
      clearEdit();
    } catch {
      toast("Couldn't save edit");
    }
    return;
  }

  threadDraftSync.cancelPendingDraftPersist();
  const body = cloneDoc(threadDraft.value);
  const attachmentIds = threadAttachments.collectAttachmentIds(body);
  const attachmentDtos = threadAttachments.collectAttachmentDtos(body);

  try {
    await threadSync.send(body, attachmentIds, attachmentDtos);
  } catch {
    toast("Couldn't send reply");
    return;
  } finally {
    threadAttachments.clearAfterSend();
  }

  await threadDraftSync.clearDraft(threadDraft);
}

function onCancelChannelEdit() {
  if (scheduledEditJobId.value) {
    channelDraft.value = emptyDoc();
    clearScheduledEdit();
    return;
  }
  channelDraft.value = emptyDoc();
  clearEdit();
}

function onCancelThreadEdit() {
  if (scheduledEditJobId.value) {
    threadDraft.value = emptyDoc();
    clearScheduledEdit();
    return;
  }
  threadDraft.value = emptyDoc();
  clearEdit();
}

async function onSchedule(payload: ScheduleCommitPayload) {
  if (channelAttachments.hasBlockingUpload.value) return;
  const dueAt = dueAtFromScheduleCommit(payload, schedulePresets);
  try {
    await scheduledSync.schedule({
      body: channelDraft.value,
      dueAt,
      recurrence: payload.recurrence,
      weekdays: payload.weekdays,
      until: payload.until,
      attachmentIds: channelAttachments.collectAttachmentIds(channelDraft.value),
    });
    await channelDraftSync.clearDraft(channelDraft);
    channelAttachments.clearAfterSend();
    toast(`Message scheduled · ${payload.whenLabel}`, {
      action: {
        label: "View",
        onClick: () => {
          outboxPanelTab.value = "scheduled";
          openOutboxPanel();
        },
      },
    });
    void workspaceOutbox.invalidate();
  } catch {
    toast("Couldn't schedule message");
  }
}

async function onThreadSchedule(payload: ScheduleCommitPayload) {
  if (!activeThreadId.value || threadAttachments.hasBlockingUpload.value) return;
  const dueAt = dueAtFromScheduleCommit(payload, schedulePresets);
  try {
    await scheduledSync.schedule({
      body: threadDraft.value,
      dueAt,
      recurrence: payload.recurrence,
      weekdays: payload.weekdays,
      until: payload.until,
      threadId: activeThreadId.value,
      attachmentIds: threadAttachments.collectAttachmentIds(threadDraft.value),
    });
    await threadDraftSync.clearDraft(threadDraft);
    threadAttachments.clearAfterSend();
    toast(`Reply scheduled · ${payload.whenLabel}`, {
      action: {
        label: "View",
        onClick: () => {
          outboxPanelTab.value = "scheduled";
          openOutboxPanel();
        },
      },
    });
    void workspaceOutbox.invalidate();
  } catch {
    toast("Couldn't schedule reply");
  }
}

const { spaces: librarySpaces, explore: exploreLibrarySpace } = useSpaceMoveTree();

async function onSaveRecordingToLibrary(payload: {
  recordingId: string;
  version: number;
  spaceId?: SpaceId | null;
}) {
  try {
    const result = await apiClient.refileArtifact(payload.recordingId as ArtifactId, {
      version: payload.version,
      ...(payload.spaceId !== undefined ? { spaceId: payload.spaceId } : {}),
    });
    toast(payload.spaceId === undefined ? "Saved to Library" : "Recording filed in space");
    await messagesSync.reload();
    if (result.artifact.spaceId) {
      await exploreLibrarySpace(result.artifact.spaceId);
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      toast("Recording changed — refresh and try again");
      return;
    }
    toast(error instanceof Error ? error.message : "Couldn't save to Library");
  }
}

function onReact(messageId: string, emoji: string) {
  void messagesSync.toggleReaction(messageId as MessageId, emoji).catch(() => {
    toast("Couldn't update reaction");
  });
}

function openOutboxPanel() {
  activeThreadId.value = null;
  outboxPanelOpen.value = true;
}

function closeOutboxPanel() {
  outboxPanelOpen.value = false;
}

function onOpenOutboxMenu() {
  openOutboxPanel();
}

function onOpenDraftFromPanel(draftId: string) {
  const draft = conversationDraftRows.value.find((row) => row.id === draftId);
  if (!draft) return;
  outboxPanelOpen.value = false;
  activeThreadId.value = draft.threadId ? (draft.threadId as MessageId) : null;
}

function onOpenThread(messageId: string) {
  outboxPanelOpen.value = false;
  activeThreadId.value = messageId as MessageId;
}

function onCloseThread() {
  activeThreadId.value = null;
}

function onEdit(messageId: string) {
  const message = findMessage(messageId);
  if (!message?.canEdit) return;

  const thread = threadSync.thread.value;
  const inThread =
    activeThreadId.value != null &&
    thread != null &&
    (thread.parent.id === messageId ||
      thread.messages.some((reply) => reply.id === messageId));

  editingMessageId.value = messageId as MessageId;
  editingInThread.value = inThread;

  if (inThread) {
    threadDraft.value = cloneDoc(message.body);
    return;
  }

  channelDraft.value = cloneDoc(message.body);
}

async function onDelete(messageId: string) {
  const message = findMessage(messageId);
  if (!message?.canDelete) return;

  try {
    await messagesSync.remove(messageId as MessageId);
  } catch {
    toast("Couldn't delete message");
  }
}

function onQuote(messageId: string) {
  toast(`Quote · ${messageId}`);
}

function onCopyLink(messageId: string) {
  toast(`Copy link · ${messageId}`);
}

function onBookmark(messageId: string) {
  toast(`Bookmark · ${messageId}`);
}

function onForward(messageId: string) {
  toast(`Forward · ${messageId}`);
}

async function onJumpQuote(messageId: string) {
  await messagesSync.jumpAround(messageId as MessageId);
  await nextTick();
  requestAnimationFrame(() => {
    timelineRef.value?.scrollToMessage(messageId, { align: "center" });
  });
}

function onEditDescription() {
  toast("Edit description");
}

function onAddPeople() {
  toast("Add people");
}

async function onRetry() {
  await messagesSync.retrySend();
}

async function onThreadRetry() {
  await threadSync.retrySend();
}

function onAction(id: ComposerActionId, surface: "channel" | "thread" = "channel") {
  if (id === "attach" || id === "image") return;
  if (id === "record") {
    recordingSurface.value = surface;
    videoRecording.openDialog();
    return;
  }
  if (id === "audio") {
    if (surface === "thread") {
      void threadAudioRecording.startRecording();
    } else {
      void channelAudioRecording.startRecording();
    }
    return;
  }
  if (id === "poll") {
    pollDialogOpen.value = true;
    return;
  }
  toast(`Coming soon · ${id}`);
}

async function onPollSubmit(payload: CreatePollInput) {
  try {
    await messagesSync.send(emptyDoc(), [], [], payload);
    await channelDraftSync.clearDraft(channelDraft);
    channelAttachments.clearAfterSend();
  } catch {
    toast("Couldn't send poll");
  }
}

function onVote(messageId: string, optionId: string) {
  void messagesSync.votePoll(messageId as MessageId, optionId as PollOptionId).catch(() => {
    toast("Couldn't record vote");
  });
}

async function onJumpToLatest() {
  readState.clearDivider();
  await messagesSync.jumpToLatest();
  await nextTick();
  requestAnimationFrame(() => {
    timelineRef.value?.scrollToEnd();
  });
}


const editingSchedule = computed(() =>
  scheduledSync.schedules.value.find((entry) => entry.id === editingScheduleId.value),
);

const schedulesErrorLabel = computed(() =>
  scheduledSync.error.value ? "Couldn't load scheduled messages." : undefined,
);

function onEditSchedule(id: string) {
  const entry = scheduledSync.schedules.value.find((item) => item.id === id);
  if (!entry) return;
  editingScheduleId.value = id as ScheduledJobId;
  scheduleEditOpen.value = true;
}

function onRescheduleFromPanel(id: string) {
  onEditSchedule(id);
}

function onEditScheduledMessageFromPanel(id: string) {
  beginScheduledEdit(id as ScheduledJobId);
}

async function onSaveScheduleEdit(payload: ScheduleCommitPayload) {
  if (!editingScheduleId.value) return;
  try {
    await scheduledSync.update({
      jobId: editingScheduleId.value,
      dueAt: payload.dueAtIso,
      recurrence: payload.recurrence,
      weekdays: payload.weekdays,
      until: payload.until,
    });
    toast(`Schedule updated · ${payload.whenLabel}`);
    void workspaceOutbox.invalidate();
  } catch {
    toast("Couldn't update schedule");
  }
}

async function onCancelSchedule(id: string) {
  try {
    await scheduledSync.cancel(id as ScheduledJobId);
    toast("Scheduled message cancelled");
    void workspaceOutbox.invalidate();
  } catch {
    toast("Couldn't cancel schedule");
  }
}

async function onDeleteConversationFile(fileId: string) {
  if (
    !(await confirm({
      title: "Delete file?",
      description: "This file will be permanently removed from the conversation.",
    }))
  ) {
    return;
  }
  deletingFileId.value = fileId;
  try {
    await filesSync.deleteFile(fileId as AttachmentId);
  } catch {
    toast("Couldn't delete file");
  } finally {
    deletingFileId.value = null;
  }
}

watch(activeThreadId, async (threadId, previous) => {
  if (previous && !threadId) {
    await nextTick();
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
  }
});

async function onThreadJumpToLatest() {
  await threadSync.jumpToLatest();
}
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <ConversationSurface
      :aside-open="
        outboxPanelOpen || Boolean(activeThreadId && threadSync.thread.value)
      "
    >
    <template #header>
      <ChannelHeader
        :channel="channelHeader"
        :outbox-badge-count="outboxBadgeCount"
        @open-outbox="onOpenOutboxMenu"
        @open-files="filesPaneOpen = true"
      />
    </template>
    <template #messages>
      <ConversationTimeline
        ref="timelineRef"
        :messages="displayMessages"
        :intro="showConversationIntro ? conversationIntro : undefined"
        :previous-page="messagesSync.previousPage.value"
        :next-page="messagesSync.nextPage.value"
        :show-jump-to-latest="messagesSync.showJumpToLatest.value"
        :edge-reset-key="timelineEdgeResetKey"
        :unread-divider-before-message-id="readState.sessionDividerId.value"
        @load-previous="messagesSync.loadPrevious()"
        @load-next="messagesSync.loadNext()"
        @jump-to-latest="onJumpToLatest"
        @react="onReact"
        @thread="onOpenThread"
        @copy-link="onCopyLink"
        @bookmark="onBookmark"
        @forward="onForward"
        @quote="onQuote"
        @jump-quote="onJumpQuote"
        @edit="onEdit"
        @delete="onDelete"
        @vote="onVote"
        @edit-description="onEditDescription"
        @add-people="onAddPeople"
        :library-spaces="librarySpaces"
        @save-to-library="onSaveRecordingToLibrary"
        @explore-library-space="exploreLibrarySpace"
        @open-recording="openRecording"
      />
    </template>
    <template #composer>
      <div class="flex min-h-0 flex-1 flex-col gap-2 overflow-visible">
        <AudioRecordingBadge
          v-if="channelAudioRecording.badgeView.value"
          :view="channelAudioRecording.badgeView.value"
          @stop="channelAudioRecording.stopRecording()"
        />
        <TypingBanner v-if="presence.typingLabel.value" :label="presence.typingLabel.value" />
        <MessageComposer
          v-model="channelDraft"
          :view="channelComposer"
          :mention-items="mentionItems"
          class="min-h-0 flex-1"
          :upload-image="channelAttachments.uploadInlineImage"
          :on-stage-files="(files) => channelAttachments.stageFiles(files)"
          :can-send="channelAttachments.hasSendableContent(channelDraft)"
          :audio-mic-devices="channelAudioRecording.microphones.value"
          :audio-mic-device-id="channelAudioRecording.micDeviceId.value"
          :on-prepare-audio-mic-picker="channelAudioRecording.prepareMicrophonePicker"
          @update:audio-mic-device-id="channelAudioRecording.setMicDeviceId($event)"
          @mention-search="onMentionSearch"
          @send="onChannelSend"
          @cancel-edit="onCancelChannelEdit"
          @retry="onRetry"
          @schedule="onSchedule"
          @action="(id) => onAction(id, 'channel')"
          @typing="presence.notifyTyping()"
          @typing-stop="presence.stopTyping()"
          @remove-attachment="channelAttachments.removeTile"
          @cancel-upload="channelAttachments.cancelUpload"
          @retry-upload="channelAttachments.retryUpload"
          @dismiss-upload="channelAttachments.dismissFailed"
        />
      </div>
    </template>
    <template v-if="activeThreadId && displayThread" #aside>
      <ThreadPane
        v-model="threadDraft"
        :thread="displayThread"
        :composer="threadComposer"
        :mention-items="mentionItems"
        :previous-page="threadSync.previousPage.value"
        :next-page="threadSync.nextPage.value"
        :show-jump-to-latest="threadSync.showJumpToLatest.value"
        :upload-image="threadAttachments.uploadInlineImage"
        :on-stage-files="(files) => threadAttachments.stageFiles(files)"
        :can-send="threadAttachments.hasSendableContent(threadDraft)"
        :library-spaces="librarySpaces"
        @save-to-library="onSaveRecordingToLibrary"
        @explore-library-space="exploreLibrarySpace"
        @open-recording="openRecording"
        :audio-recording-badge="threadAudioRecording.badgeView.value"
        :audio-mic-devices="threadAudioRecording.microphones.value"
        :audio-mic-device-id="threadAudioRecording.micDeviceId.value"
        :on-prepare-audio-mic-picker="threadAudioRecording.prepareMicrophonePicker"
        @update:audio-mic-device-id="threadAudioRecording.setMicDeviceId($event)"
        @stop-audio-recording="threadAudioRecording.stopRecording()"
        @mention-search="onMentionSearch"
        @close="onCloseThread"
        @send="onThreadSend"
        @cancel-edit="onCancelThreadEdit"
        @retry="onThreadRetry"
        @schedule="onThreadSchedule"
        @action="(id) => onAction(id, 'thread')"
        @react="onReact"
        @copy-link="onCopyLink"
        @bookmark="onBookmark"
        @forward="onForward"
        @quote="onQuote"
        @jump-quote="onJumpQuote"
        @edit="onEdit"
        @delete="onDelete"
        @vote="onVote"
        @load-previous="threadSync.loadPrevious()"
        @jump-to-latest="onThreadJumpToLatest"
        @remove-attachment="threadAttachments.removeTile"
        @cancel-upload="threadAttachments.cancelUpload"
        @retry-upload="threadAttachments.retryUpload"
        @dismiss-upload="threadAttachments.dismissFailed"
      />
    </template>
    <template v-else-if="outboxPanelOpen" #aside>
      <DraftsScheduledPanel
        v-model:tab="outboxPanelTab"
        :drafts="conversationDraftRows"
        :scheduled="conversationScheduledRows"
        :drafts-loading="workspaceOutbox.isDraftsLoading.value"
        :scheduled-loading="scheduledSync.isLoading.value"
        :drafts-error-label="workspaceOutbox.draftsError.value ? 'Couldn\u2019t load drafts.' : undefined"
        :scheduled-error-label="schedulesErrorLabel"
        @close="closeOutboxPanel"
        @open-draft="onOpenDraftFromPanel"
        @open-scheduled="onEditScheduledMessageFromPanel"
        @edit-scheduled-message="onEditScheduledMessageFromPanel"
        @reschedule-scheduled="onRescheduleFromPanel"
        @cancel-scheduled="onCancelSchedule"
      />
    </template>
  </ConversationSurface>
  </div>

  <RescheduleScheduleDialog
    v-model:open="scheduleEditOpen"
    :message="editingSchedule"
    :presets="schedulePresets"
    :user-timezone="user?.timezone ?? null"
    :schedule-timezone="workspaceMembersQuery.data.value?.scheduleTimezone ?? null"
    :scheduler-user-id="user?.id ?? null"
    :members="scheduleComposerProps.scheduleMembers"
    @save="onSaveScheduleEdit"
  />
  <PollInsertDialog v-model:open="pollDialogOpen" @submit="onPollSubmit" />

  <ConversationFilesPane
    v-model:open="filesPaneOpen"
    :view="filesSync.view.value"
    :deleting-id="deletingFileId"
    @retry="filesSync.reload()"
    @delete="onDeleteConversationFile"
    @open-recording="openRecording"
  />

  <RecordingWatchDialog
    ref="recordingDialogRef"
    v-model:open="recordingWatchOpen"
    :view="recordingWatch.view.value"
    :markers="recordingMarkers"
    @retry="recordingWatch.reload()"
    @react="onRecordingReact"
    @timeupdate="onRecordingTimeupdate"
  >
    <template v-if="recordingWatch.view.value.state === 'ready'" #comments>
      <RecordingCommentsPanel
        v-model:draft="recordingCommentsDraft"
        v-model:stamp-at-playhead="recordingStampAtPlayhead"
        :view="recordingCommentsView"
        @post="postRecordingComment()"
        @retry="reloadRecordingComments()"
        @seek="onRecordingSeek"
      />
    </template>
    <template v-if="recordingWatch.view.value.state === 'ready'" #transcription>
      <RecordingTranscriptPanel
        :view="recordingTranscriptView"
        :active-segment-index="recordingActiveSegmentIndex"
        @request="requestRecordingTranscript()"
        @retry="onRecordingTranscriptRetry()"
        @seek="onRecordingSeek"
      />
    </template>
  </RecordingWatchDialog>

  <VideoRecordingSetupDialog
    v-model:open="videoRecording.open"
    :view="videoRecording.setupView"
    :preview-canvas="videoRecording.previewCanvas"
    @cancel="videoRecording.onCancel()"
    @start="videoRecording.onStart()"
    @stop="videoRecording.onStop()"
    @minimize="videoRecording.onMinimize()"
    @move-camera="videoRecording.onMoveCamera($event)"
    @resize-camera="videoRecording.onResizeCamera($event)"
    @update:webcam-enabled="videoRecording.setWebcamEnabled($event)"
    @update:screen-enabled="videoRecording.setScreenEnabled($event)"
    @update:mic-enabled="videoRecording.setMicEnabled($event)"
    @update:system-audio-enabled="videoRecording.setSystemAudioEnabled($event)"
    @update:mirror-camera="videoRecording.setMirrorCamera($event)"
    @update:overlay-edit-mode="videoRecording.setOverlayEditMode($event)"
    @update:webcam-device-id="videoRecording.setWebcamDeviceId($event)"
    @update:mic-device-id="videoRecording.setMicDeviceId($event)"
  />

  <VideoRecordingControlsPopover
    :visible="videoRecording.controlsPopoverVisible"
    :view="videoRecording.setupView"
    :preview-canvas="videoRecording.previewCanvas"
    @stop="videoRecording.onStop()"
    @open-dialog="videoRecording.onOpenDialogDuringRecording()"
  />
</template>
