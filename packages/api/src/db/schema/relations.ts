import { relations } from "drizzle-orm";
import { account, session, user } from "./auth.js";
import { artifact } from "./artifact.js";
import { attachment, messageAttachment } from "./attachment.js";
import { conversation } from "./conversation.js";
import { conversationPeer } from "./conversation-peer.js";
import { dmSidebarPreference } from "./dm-sidebar-preference.js";
import { document } from "./document.js";
import { message, readState } from "./message.js";
import { messageReaction } from "./message-reaction.js";
import { messageDraft, messageDraftAttachment } from "./message-draft.js";
import { meeting, meetingAttendee, meetingRoom } from "./meeting.js";
import { recording } from "./recording.js";
import { scheduledJob, scheduledJobAttachment } from "./scheduled-job.js";
import { sidebarSectionPreference, spaceSidebarPin } from "./sidebar-pins.js";
import { space, spaceMembership } from "./space.js";
import { transcription } from "./transcription.js";
import { documentType, workflow, workflowStage } from "./workflow.js";

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  spaceMemberships: many(spaceMembership),
  createdSpaces: many(space),
  createdArtifacts: many(artifact),
}));

export const spaceRelations = relations(space, ({ one, many }) => ({
  parentSpace: one(space, {
    fields: [space.parentSpaceId],
    references: [space.id],
    relationName: "space_parent",
  }),
  createdByUser: one(user, {
    fields: [space.createdBy],
    references: [user.id],
  }),
  memberships: many(spaceMembership),
  childSpaces: many(space, { relationName: "space_parent" }),
  artifacts: many(artifact),
  workflows: many(workflow),
  documentTypes: many(documentType),
  sidebarPins: many(spaceSidebarPin),
  sidebarSectionPreferences: many(sidebarSectionPreference),
}));

export const spaceMembershipRelations = relations(spaceMembership, ({ one }) => ({
  space: one(space, {
    fields: [spaceMembership.spaceId],
    references: [space.id],
  }),
  user: one(user, {
    fields: [spaceMembership.userId],
    references: [user.id],
  }),
}));

export const artifactRelations = relations(artifact, ({ one, many }) => ({
  space: one(space, {
    fields: [artifact.spaceId],
    references: [space.id],
  }),
  createdByUser: one(user, {
    fields: [artifact.createdBy],
    references: [user.id],
  }),
  document: one(document, {
    fields: [artifact.id],
    references: [document.artifactId],
  }),
  conversation: one(conversation, {
    fields: [artifact.id],
    references: [conversation.artifactId],
  }),
  recording: one(recording, {
    fields: [artifact.id],
    references: [recording.artifactId],
  }),
  meetingRoom: one(meetingRoom, {
    fields: [artifact.id],
    references: [meetingRoom.artifactId],
  }),
  conversationPeers: many(conversationPeer),
  dmSidebarPreferences: many(dmSidebarPreference),
}));

export const recordingRelations = relations(recording, ({ one }) => ({
  artifact: one(artifact, {
    fields: [recording.artifactId],
    references: [artifact.id],
  }),
  recordedByUser: one(user, {
    fields: [recording.recordedBy],
    references: [user.id],
  }),
  transcription: one(transcription, {
    fields: [recording.transcriptionId],
    references: [transcription.id],
  }),
}));

export const transcriptionRelations = relations(transcription, ({ many }) => ({
  recordings: many(recording),
  meetings: many(meeting),
}));

export const meetingRoomRelations = relations(meetingRoom, ({ one, many }) => ({
  artifact: one(artifact, {
    fields: [meetingRoom.artifactId],
    references: [artifact.id],
  }),
  meetings: many(meeting),
}));

export const meetingRelations = relations(meeting, ({ one, many }) => ({
  meetingRoom: one(meetingRoom, {
    fields: [meeting.meetingRoomArtifactId],
    references: [meetingRoom.artifactId],
  }),
  roomArtifact: one(artifact, {
    fields: [meeting.meetingRoomArtifactId],
    references: [artifact.id],
  }),
  startedByUser: one(user, {
    fields: [meeting.startedBy],
    references: [user.id],
  }),
  recordingArtifact: one(artifact, {
    fields: [meeting.recordingArtifactId],
    references: [artifact.id],
    relationName: "meeting_recording",
  }),
  notesArtifact: one(artifact, {
    fields: [meeting.notesArtifactId],
    references: [artifact.id],
    relationName: "meeting_notes",
  }),
  transcription: one(transcription, {
    fields: [meeting.transcriptionId],
    references: [transcription.id],
  }),
  attendees: many(meetingAttendee),
}));

export const meetingAttendeeRelations = relations(meetingAttendee, ({ one }) => ({
  meeting: one(meeting, {
    fields: [meetingAttendee.meetingId],
    references: [meeting.id],
  }),
  user: one(user, {
    fields: [meetingAttendee.userId],
    references: [user.id],
  }),
}));

export const conversationRelations = relations(conversation, ({ one }) => ({
  artifact: one(artifact, {
    fields: [conversation.artifactId],
    references: [artifact.id],
  }),
}));

export const conversationPeerRelations = relations(conversationPeer, ({ one }) => ({
  conversation: one(artifact, {
    fields: [conversationPeer.conversationArtifactId],
    references: [artifact.id],
  }),
  user: one(user, {
    fields: [conversationPeer.userId],
    references: [user.id],
  }),
}));

export const dmSidebarPreferenceRelations = relations(dmSidebarPreference, ({ one }) => ({
  conversation: one(artifact, {
    fields: [dmSidebarPreference.conversationArtifactId],
    references: [artifact.id],
  }),
  user: one(user, {
    fields: [dmSidebarPreference.userId],
    references: [user.id],
  }),
}));

export const spaceSidebarPinRelations = relations(spaceSidebarPin, ({ one }) => ({
  user: one(user, {
    fields: [spaceSidebarPin.userId],
    references: [user.id],
  }),
  rootSpace: one(space, {
    fields: [spaceSidebarPin.rootSpaceId],
    references: [space.id],
    relationName: "sidebar_pin_root_space",
  }),
  pinnedSpace: one(space, {
    fields: [spaceSidebarPin.spaceId],
    references: [space.id],
    relationName: "sidebar_pin_space",
  }),
}));

export const sidebarSectionPreferenceRelations = relations(sidebarSectionPreference, ({ one }) => ({
  user: one(user, {
    fields: [sidebarSectionPreference.userId],
    references: [user.id],
  }),
  rootSpace: one(space, {
    fields: [sidebarSectionPreference.rootSpaceId],
    references: [space.id],
    relationName: "sidebar_section_pref_root_space",
  }),
  sectionSpace: one(space, {
    fields: [sidebarSectionPreference.spaceId],
    references: [space.id],
    relationName: "sidebar_section_pref_space",
  }),
}));

export const documentRelations = relations(document, ({ one }) => ({
  artifact: one(artifact, {
    fields: [document.artifactId],
    references: [artifact.id],
  }),
  documentType: one(documentType, {
    fields: [document.documentTypeId],
    references: [documentType.id],
  }),
  stage: one(workflowStage, {
    fields: [document.stageId],
    references: [workflowStage.id],
  }),
}));

export const workflowRelations = relations(workflow, ({ one, many }) => ({
  space: one(space, {
    fields: [workflow.spaceId],
    references: [space.id],
  }),
  stages: many(workflowStage),
  documentTypes: many(documentType),
}));

export const workflowStageRelations = relations(workflowStage, ({ one }) => ({
  workflow: one(workflow, {
    fields: [workflowStage.workflowId],
    references: [workflow.id],
  }),
}));

export const documentTypeRelations = relations(documentType, ({ one }) => ({
  space: one(space, {
    fields: [documentType.spaceId],
    references: [space.id],
  }),
  createdByUser: one(user, {
    fields: [documentType.createdBy],
    references: [user.id],
  }),
  workflow: one(workflow, {
    fields: [documentType.workflowId],
    references: [workflow.id],
  }),
}));

export const messageRelations = relations(message, ({ one, many }) => ({
  conversation: one(artifact, {
    fields: [message.conversationId],
    references: [artifact.id],
  }),
  author: one(user, {
    fields: [message.authorId],
    references: [user.id],
  }),
  attachments: many(messageAttachment),
  reactions: many(messageReaction),
}));

export const messageReactionRelations = relations(messageReaction, ({ one }) => ({
  message: one(message, { fields: [messageReaction.messageId], references: [message.id] }),
  user: one(user, { fields: [messageReaction.userId], references: [user.id] }),
}));

export const readStateRelations = relations(readState, ({ one }) => ({
  conversation: one(artifact, {
    fields: [readState.conversationId],
    references: [artifact.id],
  }),
  user: one(user, {
    fields: [readState.userId],
    references: [user.id],
  }),
}));

export const attachmentRelations = relations(attachment, ({ one, many }) => ({
  rootSpace: one(space, {
    fields: [attachment.rootSpaceId],
    references: [space.id],
  }),
  conversation: one(artifact, {
    fields: [attachment.conversationId],
    references: [artifact.id],
  }),
  uploadedByUser: one(user, {
    fields: [attachment.uploadedBy],
    references: [user.id],
  }),
  messageJoins: many(messageAttachment),
}));

export const messageAttachmentRelations = relations(messageAttachment, ({ one }) => ({
  message: one(message, {
    fields: [messageAttachment.messageId],
    references: [message.id],
  }),
  attachment: one(attachment, {
    fields: [messageAttachment.attachmentId],
    references: [attachment.id],
  }),
}));

export const messageDraftRelations = relations(messageDraft, ({ one, many }) => ({
  conversation: one(artifact, {
    fields: [messageDraft.conversationId],
    references: [artifact.id],
  }),
  author: one(user, {
    fields: [messageDraft.authorId],
    references: [user.id],
  }),
  attachments: many(messageDraftAttachment),
}));

export const messageDraftAttachmentRelations = relations(messageDraftAttachment, ({ one }) => ({
  draft: one(messageDraft, {
    fields: [messageDraftAttachment.draftId],
    references: [messageDraft.id],
  }),
  attachment: one(attachment, {
    fields: [messageDraftAttachment.attachmentId],
    references: [attachment.id],
  }),
}));

export const scheduledJobRelations = relations(scheduledJob, ({ one, many }) => ({
  rootSpace: one(space, {
    fields: [scheduledJob.rootSpaceId],
    references: [space.id],
  }),
  attachments: many(scheduledJobAttachment),
}));

export const scheduledJobAttachmentRelations = relations(scheduledJobAttachment, ({ one }) => ({
  job: one(scheduledJob, {
    fields: [scheduledJobAttachment.jobId],
    references: [scheduledJob.id],
  }),
  attachment: one(attachment, {
    fields: [scheduledJobAttachment.attachmentId],
    references: [attachment.id],
  }),
}));
