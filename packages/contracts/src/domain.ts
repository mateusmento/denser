import { z } from "zod";
import { ArtifactLocationId, ArtifactLocationKind } from "./artifact-location.js";
import {
  ArtifactId,
  AttachmentId,
  DocumentTypeId,
  SpaceId,
  TranscriptionId,
  UserId,
  WorkflowId,
  WorkflowStageId,
} from "./ids.js";
import {
  PropertyDefinition,
  PropertyDefinitionsFromStorage,
  PropertyOption,
  PropertyType,
} from "./property-definition.js";
import { PublicShareToken } from "./public-facing.js";
import { ReactionAggregateDto } from "./reaction.js";

/** Stable dev seed IDs — safe for fixtures and e2e. */
export const SEED_USER_ALICE = "00000000-0000-4000-8000-000000000001" as UserId;
export const SEED_USER_BOB = "00000000-0000-4000-8000-000000000002" as UserId;
export const SEED_USER_CAROL = "00000000-0000-4000-8000-000000000003" as UserId;
export const SEED_USER_DAVID = "00000000-0000-4000-8000-000000000004" as UserId;
export const SEED_USER_EMMA = "00000000-0000-4000-8000-000000000005" as UserId;
export const SEED_USER_FRANK = "00000000-0000-4000-8000-000000000006" as UserId;

export const SEED_SPACE_ACME = "00000000-0000-4000-8000-000000000010" as SpaceId;
export const SEED_SPACE_ENGINEERING = "00000000-0000-4000-8000-000000000011" as SpaceId;
export const SEED_SPACE_CORE_PLATFORM = "00000000-0000-4000-8000-000000000012" as SpaceId;
export const SEED_SPACE_SPRINT_PAST = "00000000-0000-4000-8000-000000000013" as SpaceId;
export const SEED_SPACE_SPRINT_ACTIVE = "00000000-0000-4000-8000-000000000014" as SpaceId;
export const SEED_SPACE_SPRINT_UPCOMING = "00000000-0000-4000-8000-000000000015" as SpaceId;
export const SEED_SPACE_MOBILE_PROJECT = "00000000-0000-4000-8000-000000000016" as SpaceId;
export const SEED_SPACE_ARCH_RFCS = "00000000-0000-4000-8000-000000000017" as SpaceId;
export const SEED_SPACE_LEADERSHIP = "00000000-0000-4000-8000-000000000018" as SpaceId;
export const SEED_SPACE_DESIGN_SYSTEM = "00000000-0000-4000-8000-000000000019" as SpaceId;
export const SEED_SPACE_RESEARCH = "00000000-0000-4000-8000-00000000001a" as SpaceId;
export const SEED_SPACE_GROWTH_SCRUM = "00000000-0000-4000-8000-00000000001b" as SpaceId;
export const SEED_SPACE_GROWTH_SPRINT_PAST = "00000000-0000-4000-8000-00000000001c" as SpaceId;
export const SEED_SPACE_GROWTH_SPRINT_ACTIVE = "00000000-0000-4000-8000-00000000001d" as SpaceId;
export const SEED_SPACE_GROWTH_SPRINT_UPCOMING = "00000000-0000-4000-8000-00000000001e" as SpaceId;

export const SEED_ARTIFACT_PERSONAL_NOTES = "00000000-0000-4000-8000-000000000020" as ArtifactId;
export const SEED_ARTIFACT_ONBOARDING_NOTES = "00000000-0000-4000-8000-000000000021" as ArtifactId;
export const SEED_ARTIFACT_ADR_001 = "00000000-0000-4000-8000-000000000022" as ArtifactId;
export const SEED_ARTIFACT_RFC_REALTIME = "00000000-0000-4000-8000-000000000023" as ArtifactId;
export const SEED_ARTIFACT_INCIDENT_RUNBOOK = "00000000-0000-4000-8000-000000000024" as ArtifactId;
export const SEED_ARTIFACT_API_GUIDELINES = "00000000-0000-4000-8000-000000000025" as ArtifactId;
export const SEED_ARTIFACT_DESIGN_TOKENS = "00000000-0000-4000-8000-000000000026" as ArtifactId;
export const SEED_ARTIFACT_A11Y_STANDARDS = "00000000-0000-4000-8000-000000000027" as ArtifactId;
export const SEED_ARTIFACT_STRATEGY_OKRS = "00000000-0000-4000-8000-000000000028" as ArtifactId;
export const SEED_ARTIFACT_USER_RESEARCH = "00000000-0000-4000-8000-000000000029" as ArtifactId;
export const SEED_ARTIFACT_WEEKLY_PRIORITIES = "00000000-0000-4000-8000-00000000002a" as ArtifactId;

export const SEED_ARTIFACT_CHAN_GENERAL = "00000000-0000-4000-8000-000000000030" as ArtifactId;
export const SEED_ARTIFACT_CHAN_ENGINEERING = "00000000-0000-4000-8000-000000000031" as ArtifactId;
export const SEED_ARTIFACT_CHAN_PRODUCT = "00000000-0000-4000-8000-000000000032" as ArtifactId;
export const SEED_ARTIFACT_CHAN_RANDOM = "00000000-0000-4000-8000-000000000033" as ArtifactId;
export const SEED_ARTIFACT_DM_CAROL = "00000000-0000-4000-8000-000000000034" as ArtifactId;
export const SEED_ARTIFACT_DM_DAVID = "00000000-0000-4000-8000-000000000035" as ArtifactId;
export const SEED_ARTIFACT_DM_GROUP = "00000000-0000-4000-8000-000000000036" as ArtifactId;

export const TipTapDoc = z
  .object({
    type: z.literal("doc"),
    content: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .catchall(z.unknown());
export type TipTapDoc = z.infer<typeof TipTapDoc>;

export const SpaceRole = z.enum(["owner", "admin", "member"]);
export type SpaceRole = z.infer<typeof SpaceRole>;

export const SpaceVisibility = z.enum(["public", "private"]);
export type SpaceVisibility = z.infer<typeof SpaceVisibility>;

export const SpacePreset = z.enum(["folder", "project", "scrum"]);
export type SpacePreset = z.infer<typeof SpacePreset>;

export const SprintRole = z.enum(["upcoming", "active", "past"]);
export type SprintRole = z.infer<typeof SprintRole>;

export const StageKind = z.enum(["idle", "in_progress", "blocked", "settled", "cancelled"]);
export type StageKind = z.infer<typeof StageKind>;

export const DocumentTypeKey = z.enum(["issue", "spec", "doc", "notes"]);
export type DocumentTypeKey = z.infer<typeof DocumentTypeKey>;

export const SprintDurationWeeks = z.union([z.literal(1), z.literal(2), z.literal(4)]);
export type SprintDurationWeeks = z.infer<typeof SprintDurationWeeks>;

export const AssignableSpaceRole = z.enum(["admin", "member"]);
export type AssignableSpaceRole = z.infer<typeof AssignableSpaceRole>;

export const ArtifactKind = z.enum(["document", "conversation", "recording", "meeting_room"]);
export type ArtifactKind = z.infer<typeof ArtifactKind>;

export const DEFAULT_SPACE_ICON = "folder" as const;

export const SpaceIcon = z.enum([
  DEFAULT_SPACE_ICON,
  "briefcase",
  "rocket",
  "heart",
  "star",
  "code",
  "users",
  "book",
]);
export type SpaceIcon = z.infer<typeof SpaceIcon>;

export {
  PropertyType,
  PropertyOption,
  PropertyDefinition,
  PropertySemanticRole,
  DateFormat,
  TimeFormat,
  DateReminderPreset,
  DateReminderUnit,
  DateNotificationConfig,
  type TextPropertyDefinition,
  type NumberPropertyDefinition,
  type DatePropertyDefinition,
  type PersonPropertyDefinition,
  type SelectPropertyDefinition,
  type MultiSelectPropertyDefinition,
  type RelationPropertyDefinition,
  sanitizePropertyDefinition,
  sanitizePropertyDefinitions,
  PropertyDefinitionsFromStorage,
  resolvePropertyByRole,
  propertyDefinitionHasEditor,
  isSelectPropertyDefinition,
  isRelationPropertyDefinition,
  isPersonPropertyDefinition,
  isDatePropertyDefinition,
  parsePersonPropertyValue,
  memberDisplayLabel,
  buildPropertyDefinition,
} from "./property-definition.js";

export const SpaceSummary = z.object({
  id: SpaceId,
  title: z.string(),
  icon: SpaceIcon.nullable(),
  parentSpaceId: SpaceId.nullable(),
  rootSpaceId: SpaceId.nullable(),
  visibility: SpaceVisibility,
  /** Independent of `visibility` — see ARTIFACT-LOCATION-AND-SHARING.md P1/P6. */
  publicFacing: z.boolean().optional(),
  publicShareToken: PublicShareToken.nullable().optional(),
  timezone: z.string().nullable().optional(),
  createdBy: UserId,
  showBacklog: z.boolean(),
  showBoard: z.boolean(),
  sprintingEnabled: z.boolean(),
  sprintRole: SprintRole.nullable(),
  sprintDurationWeeks: SprintDurationWeeks,
  activeSprintId: SpaceId.nullable(),
  upcomingSprintId: SpaceId.nullable(),
  allowedArtifactKinds: z.array(ArtifactKind).nullable().optional(),
  allowedDocumentTypeIds: z.array(DocumentTypeId).nullable().optional(),
  defaultDocumentTypeId: DocumentTypeId.nullable().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type SpaceSummary = z.infer<typeof SpaceSummary>;

export const DEFAULT_SPACE_PLANNING = {
  showBacklog: false,
  showBoard: false,
  sprintingEnabled: false,
  sprintRole: null,
  sprintDurationWeeks: 2,
  activeSprintId: null,
  upcomingSprintId: null,
} as const satisfies Pick<
  SpaceSummary,
  | "showBacklog"
  | "showBoard"
  | "sprintingEnabled"
  | "sprintRole"
  | "sprintDurationWeeks"
  | "activeSprintId"
  | "upcomingSprintId"
>;

export const SpaceMember = z.object({
  userId: UserId,
  name: z.string(),
  username: z.string().nullable(),
  role: SpaceRole,
  createdAt: z.string().datetime(),
  /** Profile timezone for schedule member matrix labels. */
  timezone: z.string().nullable().optional(),
});
export type SpaceMember = z.infer<typeof SpaceMember>;

export const ArtifactSummary = z.object({
  id: ArtifactId,
  kind: ArtifactKind,
  title: z.string(),
  /**
   * @deprecated Prefer `locationKind` / `locationId` (recording-platform 01–03).
   * Kept for dual-read while rows migrate off artifact `space_id`.
   * When `locationKind === "artifact"`, this is null even if the host lives in a space.
   */
  spaceId: SpaceId.nullable(),
  /** Filing target kind; null = personal-home root. */
  locationKind: ArtifactLocationKind.nullable().optional(),
  /** Space id or host artifact id; null iff `locationKind` is null. */
  locationId: ArtifactLocationId.nullable().optional(),
  rootSpaceId: SpaceId.nullable(),
  createdBy: UserId,
  version: z.number().int().positive(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  /** Independent of Space visibility — see ARTIFACT-LOCATION-AND-SHARING.md P1/P6. */
  publicFacing: z.boolean().optional(),
  publicShareToken: PublicShareToken.nullable().optional(),
  rank: z.number().int().optional(),
  stageId: WorkflowStageId.nullable().optional(),
  stageName: z.string().nullable().optional(),
  stageKind: StageKind.nullable().optional(),
  documentTypeId: DocumentTypeId.nullable().optional(),
  documentTypeKey: DocumentTypeKey.nullable().optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
});
export type ArtifactSummary = z.infer<typeof ArtifactSummary>;

export const DocumentView = ArtifactSummary.extend({
  body: TipTapDoc,
  properties: z.record(z.string(), z.unknown()).default({}),
});
export type DocumentView = z.infer<typeof DocumentView>;

export const WorkflowStageView = z.object({
  id: WorkflowStageId,
  name: z.string(),
  kind: StageKind,
  sort: z.number().int(),
  allowedSourceStageIds: z.array(WorkflowStageId),
});
export type WorkflowStageView = z.infer<typeof WorkflowStageView>;

export const WorkflowView = z.object({
  id: WorkflowId,
  name: z.string(),
  spaceId: SpaceId,
  stages: z.array(WorkflowStageView),
});
export type WorkflowView = z.infer<typeof WorkflowView>;

export const DocumentTypeView = z.object({
  id: DocumentTypeId,
  name: z.string(),
  key: DocumentTypeKey,
  workflowId: WorkflowId.nullable(),
  properties: PropertyDefinitionsFromStorage.default([]),
});
export type DocumentTypeView = z.infer<typeof DocumentTypeView>;

export const PatchDocumentTypeInput = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  properties: z.array(z.unknown()).optional(),
});
export type PatchDocumentTypeInput = z.infer<typeof PatchDocumentTypeInput>;

export const PatchDocumentTypeResponse = z.object({
  documentType: DocumentTypeView,
});
export type PatchDocumentTypeResponse = z.infer<typeof PatchDocumentTypeResponse>;

export const AddDocumentTypePropertyInput = z.object({
  name: z.string().trim().min(1).max(100),
  key: z.string().trim().min(1).max(100).optional(),
  type: PropertyType,
  options: z.array(PropertyOption).optional(),
  relationSpaceId: SpaceId.nullable().optional(),
  allowMultiple: z.boolean().optional(),
});
export type AddDocumentTypePropertyInput = z.infer<typeof AddDocumentTypePropertyInput>;

export const AddDocumentTypePropertyResponse = z.object({
  documentType: DocumentTypeView,
});
export type AddDocumentTypePropertyResponse = z.infer<typeof AddDocumentTypePropertyResponse>;

export const HomeResponse = z.object({
  spaces: z.array(SpaceSummary),
  artifacts: z.array(ArtifactSummary),
});
export type HomeResponse = z.infer<typeof HomeResponse>;

export const SpaceDetailResponse = z.object({
  space: SpaceSummary,
  childSpaces: z.array(SpaceSummary),
  artifacts: z.array(ArtifactSummary),
  members: z.array(SpaceMember),
  assignableMembers: z.array(SpaceMember).optional(),
  canManage: z.boolean(),
  workflow: WorkflowView.nullable(),
  documentTypes: z.array(DocumentTypeView),
});
export type SpaceDetailResponse = z.infer<typeof SpaceDetailResponse>;

export const AddSpaceMemberInput = z.object({
  username: z.string().trim().min(1).max(64),
  role: AssignableSpaceRole.default("member"),
});
export type AddSpaceMemberInput = z.infer<typeof AddSpaceMemberInput>;

export const AddSpaceMemberResponse = z.object({
  member: SpaceMember,
});
export type AddSpaceMemberResponse = z.infer<typeof AddSpaceMemberResponse>;

export const PatchSpaceInput = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  icon: SpaceIcon.nullable().optional(),
  visibility: SpaceVisibility.optional(),
  parentSpaceId: SpaceId.nullable().optional(),
  timezone: z.string().min(1).optional(),
  allowedArtifactKinds: z.array(ArtifactKind).nullable().optional(),
  allowedDocumentTypeIds: z.array(DocumentTypeId).nullable().optional(),
  defaultDocumentTypeId: DocumentTypeId.nullable().optional(),
});
export type PatchSpaceInput = z.infer<typeof PatchSpaceInput>;

export const PatchSpaceResponse = z.object({
  space: SpaceSummary,
});
export type PatchSpaceResponse = z.infer<typeof PatchSpaceResponse>;

export const CreateSpaceInput = z.object({
  title: z.string().trim().min(1).max(200),
  parentSpaceId: SpaceId.optional(),
  visibility: SpaceVisibility.optional(),
  preset: SpacePreset.optional(),
  allowedArtifactKinds: z.array(ArtifactKind).nullable().optional(),
  allowedDocumentTypeIds: z.array(DocumentTypeId).nullable().optional(),
  defaultDocumentTypeId: DocumentTypeId.nullable().optional(),
});
export type CreateSpaceInput = z.infer<typeof CreateSpaceInput>;

export const CreateSpaceResponse = z.object({
  space: SpaceSummary,
});
export type CreateSpaceResponse = z.infer<typeof CreateSpaceResponse>;

export const EnableSprintsResponse = z.object({
  space: SpaceSummary,
});
export type EnableSprintsResponse = z.infer<typeof EnableSprintsResponse>;

export const CreateDocumentInput = z.object({
  title: z.string().trim().max(200).optional(),
  /** @deprecated Prefer `locationKind` / `locationId` when filing in a space. */
  spaceId: SpaceId.optional(),
  locationKind: ArtifactLocationKind.optional(),
  locationId: ArtifactLocationId.optional(),
  body: TipTapDoc.optional(),
  documentTypeKey: DocumentTypeKey.optional(),
  documentTypeId: DocumentTypeId.nullable().optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
});
export type CreateDocumentInput = z.infer<typeof CreateDocumentInput>;

export const CreateDocumentResponse = z.object({
  document: DocumentView,
});
export type CreateDocumentResponse = z.infer<typeof CreateDocumentResponse>;

export const PatchDocumentInput = z.object({
  title: z.string().trim().max(200).optional(),
  body: TipTapDoc.optional(),
  /** @deprecated Prefer `locationKind` / `locationId`. */
  spaceId: SpaceId.nullable().optional(),
  locationKind: ArtifactLocationKind.nullable().optional(),
  locationId: ArtifactLocationId.nullable().optional(),
  afterId: ArtifactId.nullable().optional(),
  beforeId: ArtifactId.nullable().optional(),
  stageId: WorkflowStageId.nullable().optional(),
  documentTypeId: DocumentTypeId.nullable().optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
  version: z.number().int().positive(),
});
export type PatchDocumentInput = z.infer<typeof PatchDocumentInput>;

export const GetDocumentResponse = z.object({
  document: DocumentView,
  documentType: DocumentTypeView.nullable().optional(),
});
export type GetDocumentResponse = z.infer<typeof GetDocumentResponse>;

export const PatchDocumentResponse = z.object({
  document: DocumentView,
});
export type PatchDocumentResponse = z.infer<typeof PatchDocumentResponse>;

export const DocumentConflictResponse = z.object({
  error: z.literal("conflict"),
  document: DocumentView,
});
export type DocumentConflictResponse = z.infer<typeof DocumentConflictResponse>;

export const ConversationKind = z.enum(["regular", "direct"]);
export type ConversationKind = z.infer<typeof ConversationKind>;

export const ConversationView = ArtifactSummary.extend({
  conversationKind: ConversationKind,
  /** 1:1 direct only — other participant for presence dots and sidebar label. */
  peerUserId: UserId.nullable().optional(),
  /** Resolved schedule timezone for this conversation (private ancestor walk). */
  scheduleTimezone: z.string().nullable().optional(),
});
export type ConversationView = z.infer<typeof ConversationView>;

export const CreateConversationInput = z.object({
  title: z.string().trim().max(200).optional(),
  /** @deprecated Prefer `locationKind` / `locationId` when filing in a space. */
  spaceId: SpaceId.optional(),
  locationKind: ArtifactLocationKind.optional(),
  locationId: ArtifactLocationId.optional(),
  /** Accepted for create+send; persisted when messaging ships. */
  initialMessage: TipTapDoc.optional(),
});
export type CreateConversationInput = z.infer<typeof CreateConversationInput>;

export const CreateDirectConversationInput = z
  .object({
    rootSpaceId: SpaceId,
    /** Other participants by id; the creator is added server-side. */
    memberUserIds: z.array(UserId).min(1).optional(),
    /** Other participants by username; resolved within the root space roster. */
    memberUsernames: z.array(z.string().trim().min(1)).min(1).optional(),
    /** Optional nested-space context where the DM was started. */
    spaceId: SpaceId.optional(),
    title: z.string().trim().max(200).optional(),
  })
  .refine(
    (value) => (value.memberUserIds?.length ?? 0) > 0 || (value.memberUsernames?.length ?? 0) > 0,
    { message: "Provide memberUserIds or memberUsernames" },
  );
export type CreateDirectConversationInput = z.infer<typeof CreateDirectConversationInput>;

export const ListDirectConversationsResponse = z.object({
  conversations: z.array(ConversationView),
});
export type ListDirectConversationsResponse = z.infer<typeof ListDirectConversationsResponse>;

export const CreateDirectConversationResponse = z.object({
  conversation: ConversationView,
  created: z.boolean(),
});
export type CreateDirectConversationResponse = z.infer<typeof CreateDirectConversationResponse>;

export const CreateConversationResponse = z.object({
  conversation: ConversationView,
});
export type CreateConversationResponse = z.infer<typeof CreateConversationResponse>;

export const PatchConversationInput = z.object({
  title: z.string().trim().max(200).optional(),
  /** @deprecated Prefer `locationKind` / `locationId`. */
  spaceId: SpaceId.nullable().optional(),
  locationKind: ArtifactLocationKind.nullable().optional(),
  locationId: ArtifactLocationId.nullable().optional(),
  version: z.number().int().positive(),
});
export type PatchConversationInput = z.infer<typeof PatchConversationInput>;

export const GetConversationResponse = z.object({
  conversation: ConversationView,
});
export type GetConversationResponse = z.infer<typeof GetConversationResponse>;

export const PatchConversationResponse = z.object({
  conversation: ConversationView,
});
export type PatchConversationResponse = z.infer<typeof PatchConversationResponse>;

export const ConversationConflictResponse = z.object({
  error: z.literal("conflict"),
  conversation: ConversationView,
});
export type ConversationConflictResponse = z.infer<typeof ConversationConflictResponse>;

/**
 * Refile an artifact into a space (or home). Omitting `spaceId` defaults to the
 * host's space when the artifact is currently `locationKind=artifact`.
 */
export const RefileArtifactInput = z.object({
  /** Target space; `null` = personal-home root. Omit to default from host. */
  spaceId: SpaceId.nullable().optional(),
  version: z.number().int().positive(),
});
export type RefileArtifactInput = z.infer<typeof RefileArtifactInput>;

export const RefileArtifactResponse = z.object({
  artifact: ArtifactSummary,
});
export type RefileArtifactResponse = z.infer<typeof RefileArtifactResponse>;

export const ArtifactConflictResponse = z.object({
  error: z.literal("conflict"),
  artifact: ArtifactSummary,
});
export type ArtifactConflictResponse = z.infer<typeof ArtifactConflictResponse>;

export const PublishSpaceResponse = z.object({
  space: SpaceSummary,
});
export type PublishSpaceResponse = z.infer<typeof PublishSpaceResponse>;

export const PublishArtifactResponse = z.object({
  artifact: ArtifactSummary,
});
export type PublishArtifactResponse = z.infer<typeof PublishArtifactResponse>;

/** On-demand transcription lifecycle (Q15 — never auto-runs on create). */
export const TranscriptionStatus = z.enum(["none", "pending", "ready", "failed"]);
export type TranscriptionStatus = z.infer<typeof TranscriptionStatus>;

/** How cues were produced (captions-as-SoT is flagged / deferred). */
export const TranscriptionSource = z.enum(["whisper", "livekit_captions"]);
export type TranscriptionSource = z.infer<typeof TranscriptionSource>;

/** Timed cue on the media timeline (seconds). `cueId` is stable for TipTap timed-cue. */
export const TranscriptionSegment = z.object({
  cueId: z.uuid(),
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  text: z.string(),
});
export type TranscriptionSegment = z.infer<typeof TranscriptionSegment>;

/** Embedded transcription payload (status + cues) on Recording / public share. */
export const RecordingTranscription = z.object({
  status: TranscriptionStatus,
  segments: z.array(TranscriptionSegment),
});
export type RecordingTranscription = z.infer<typeof RecordingTranscription>;

/** First-class Transcription domain entity. */
export const TranscriptionView = z.object({
  id: TranscriptionId,
  status: TranscriptionStatus,
  source: TranscriptionSource.nullable(),
  segments: z.array(TranscriptionSegment),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type TranscriptionView = z.infer<typeof TranscriptionView>;

export const GetTranscriptionResponse = z.object({
  transcription: TranscriptionView,
});
export type GetTranscriptionResponse = z.infer<typeof GetTranscriptionResponse>;

export const RecordingView = ArtifactSummary.extend({
  mimeType: z.string(),
  originalFilename: z.string(),
  byteSize: z.number().int().nonnegative(),
  recordedAt: z.string().datetime(),
  recordedBy: UserId,
  url: z.string(),
  /** First-frame JPEG when auto-thumb generation succeeded. */
  thumbnailUrl: z.string().nullable(),
  /** Null when never requested (status none). */
  transcriptionId: TranscriptionId.nullable(),
  transcription: RecordingTranscription,
  /** Artifact-level reaction aggregates (not time-coded). */
  reactions: z.array(ReactionAggregateDto).default([]),
});
export type RecordingView = z.infer<typeof RecordingView>;

/**
 * Create a Recording by adopting a completed upload's blob (attachment row is
 * removed; object stays under Recording ownership). Dedicated recording upload
 * can replace this association later.
 */
export const CreateRecordingInput = z.object({
  title: z.string().trim().max(200).optional(),
  /** @deprecated Prefer locationKind / locationId. */
  spaceId: SpaceId.optional(),
  locationKind: ArtifactLocationKind.optional(),
  locationId: ArtifactLocationId.optional(),
  attachmentId: AttachmentId,
  recordedAt: z.string().datetime().optional(),
});
export type CreateRecordingInput = z.infer<typeof CreateRecordingInput>;

export const CreateRecordingResponse = z.object({
  recording: RecordingView,
});
export type CreateRecordingResponse = z.infer<typeof CreateRecordingResponse>;

export const GetRecordingResponse = z.object({
  recording: RecordingView,
});
export type GetRecordingResponse = z.infer<typeof GetRecordingResponse>;

/** Poll / read transcription status + segments for a Recording. */
export const GetRecordingTranscriptionResponse = z.object({
  transcription: RecordingTranscription,
});
export type GetRecordingTranscriptionResponse = z.infer<typeof GetRecordingTranscriptionResponse>;

/** On-demand request to enqueue transcription (Q15). Default re-queues when idle (none/failed). */
export const RequestRecordingTranscriptionInput = z.object({
  /** Re-run even when the transcript is already ready (ready → pending). */
  regenerate: z.boolean().optional(),
});
export type RequestRecordingTranscriptionInput = z.infer<typeof RequestRecordingTranscriptionInput>;

export const RequestRecordingTranscriptionResponse = z.object({
  transcription: RecordingTranscription,
});
export type RequestRecordingTranscriptionResponse = z.infer<
  typeof RequestRecordingTranscriptionResponse
>;

/**
 * Queue seam for transcription jobs. Schedules work; does not wait for
 * the provider to finish (in-process async is fine for the stub).
 */
export type EnqueueTranscriptionJob = (input: { recordingArtifactId: ArtifactId }) => Promise<void>;

/**
 * ASR / cue provider seam. Adapters return timed segments or throw to fail.
 */
export type TranscriptionProvider = {
  transcribe(input: {
    recordingArtifactId: ArtifactId;
    storageKey: string;
    mimeType: string;
  }): Promise<{ segments: TranscriptionSegment[] }>;
};

/** Notes generate lifecycle mirrored for UX (Document fields / job). */
export const NotesGenerateStatus = z.enum(["idle", "pending", "ready", "failed"]);
export type NotesGenerateStatus = z.infer<typeof NotesGenerateStatus>;

/**
 * Queue seam for Notes generation over a ready Transcription.
 */
export type EnqueueNotesJob = (input: {
  transcriptionId: TranscriptionId;
  /** Existing Notes Document to regenerate; omit to create. */
  notesArtifactId?: ArtifactId;
  /** Host for new Notes (Recording-only path). */
  hostArtifactId: ArtifactId;
}) => Promise<void>;

export type NotesProvider = {
  generate(input: {
    transcriptionId: TranscriptionId;
    segments: TranscriptionSegment[];
  }): Promise<{ title: string; body: TipTapDoc }>;
};

export const GenerateNotesInput = z.object({
  transcriptionId: TranscriptionId,
  /** Recording (or later meeting room) that hosts the Notes Document. */
  hostArtifactId: ArtifactId,
  notesArtifactId: ArtifactId.optional(),
});
export type GenerateNotesInput = z.infer<typeof GenerateNotesInput>;

export const GenerateNotesResponse = z.object({
  notesArtifactId: ArtifactId,
  status: NotesGenerateStatus,
});
export type GenerateNotesResponse = z.infer<typeof GenerateNotesResponse>;

/** Summary of Notes hosted on a Recording (or null when none yet). */
export const RecordingNotesSummary = z.object({
  notesArtifactId: ArtifactId,
  status: NotesGenerateStatus,
  title: z.string(),
});
export type RecordingNotesSummary = z.infer<typeof RecordingNotesSummary>;

export const GetRecordingNotesResponse = z.object({
  notes: RecordingNotesSummary.nullable(),
});
export type GetRecordingNotesResponse = z.infer<typeof GetRecordingNotesResponse>;

/** Anonymous resolve of a public share token (read-only). */
export const PublicShareResolveResponse = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("space"),
    space: SpaceSummary,
  }),
  z.object({
    kind: z.literal("artifact"),
    artifact: ArtifactSummary,
  }),
  z.object({
    kind: z.literal("document"),
    document: DocumentView,
  }),
  z.object({
    kind: z.literal("conversation"),
    conversation: ConversationView,
  }),
  z.object({
    kind: z.literal("recording"),
    recording: RecordingView,
  }),
]);
export type PublicShareResolveResponse = z.infer<typeof PublicShareResolveResponse>;

export const DirectConversationSidebarPreferenceResponse = z.object({
  conversationId: ArtifactId,
  hidden: z.boolean(),
});
export type DirectConversationSidebarPreferenceResponse = z.infer<
  typeof DirectConversationSidebarPreferenceResponse
>;
