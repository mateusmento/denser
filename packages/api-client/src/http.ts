import {
  AddSpaceMemberInput,
  AddSpaceMemberResponse,
  AttachmentDto,
  CompleteConversationUploadResponse,
  ConversationConflictResponse,
  CreateConversationInput,
  CreateConversationResponse,
  CreateDirectConversationInput,
  CreateDirectConversationResponse,
  CreateDocumentInput,
  CreateDocumentResponse,
  CreateSpaceInput,
  CreateSpaceResponse,
  DocumentConflictResponse,
  EditMessageInput,
  GetConversationResponse,
  GetDocumentResponse,
  GetUnreadSummaryResponse,
  MarkConversationReadResponse,
  UnreadConversationSummary,
  ListDirectConversationsResponse,
  ListMessagesQuery,
  ListMessagesResponse,
  ListThreadMessagesQuery,
  MessageDraftDto,
  PatchConversationInput,
  PostMessageInput,
  PostMessageResponse,
  ToggleReactionInput,
  ToggleReactionResponse,
  ToggleRecordingReactionResponse,
  PatchConversationResponse,
  EnableSprintsResponse,
  HomeResponse,
  PatchDocumentInput,
  PatchDocumentResponse,
  PatchDocumentTypeInput,
  PatchDocumentTypeResponse,
  PatchSpaceInput,
  PatchSpaceResponse,
  RefileArtifactInput,
  RefileArtifactResponse,
  ArtifactConflictResponse,
  PublishSpaceResponse,
  PublishArtifactResponse,
  PublicShareResolveResponse,
  CreateRecordingInput,
  CreateRecordingResponse,
  CreateConversationRecordingInput,
  CreateConversationRecordingResponse,
  CreateDocumentRecordingInput,
  CreateDocumentRecordingResponse,
  GetRecordingResponse,
  GetRecordingTranscriptionResponse,
  GetTranscriptionResponse,
  RequestRecordingTranscriptionInput,
  RequestRecordingTranscriptionResponse,
  GenerateNotesInput,
  GenerateNotesResponse,
  GetRecordingNotesResponse,
  CreateRecordingRefAttachmentInput,
  CreateRecordingRefAttachmentResponse,
  CreateMeetingRoomInput,
  CreateMeetingRoomResponse,
  GetMeetingRoomResponse,
  PatchMeetingRoomInput,
  PatchMeetingRoomResponse,
  ListMeetingsResponse,
  GetMeetingResponse,
  StartMeetingInput,
  StartMeetingResponse,
  EndMeetingResponse,
  GetMeetingJoinCredentialsResponse,
  ListMeetingAttendeesResponse,
  ListCommentsQuery,
  ListCommentsResponse,
  PostCommentInput,
  PostCommentResponse,
  SEED_ARTIFACT_ONBOARDING_NOTES,
  SpaceDetailResponse,
  StartConversationUploadInput,
  StartConversationUploadResponse,
  StartSpaceUploadInput,
  StartSpaceUploadResponse,
  CompleteSpaceUploadResponse,
  VotePollInput,
  VotePollResponse,
  CreatePollInput,
  UpsertMessageDraftInput,
  ListScheduledMessagesResponse,
  ScheduleMessageInput,
  ScheduleMessageResponse,
  UpdateScheduledMessageInput,
  DirectConversationSidebarPreferenceResponse,
  ListDeliveredAttachmentsResponse,
  ListDraftOutboxResponse,
  DraftOutboxCountResponse,
  ListScheduledOutboxResponse,
  ScheduledOutboxCountResponse,
  ListSidebarPinsResponse,
  ListSidebarSectionPreferencesResponse,
  PutSidebarSectionPreferenceResponse,
  SidebarSectionPreference,
  UpdateSidebarSectionPreferenceInput,
  PutSidebarSectionPreferenceInput,
  type ArtifactId,
  type AttachmentId,
  type ClientId,
  type DocumentTypeId,
  type MeetingAttendeeId,
  type MeetingId,
  type MessageId,
  type SpaceId,
  type ScheduledJobId,
  type TranscriptionId,
  type UserId,
} from "@denser/contracts";
import {
  HealthResponse,
  MeResponse,
  PatchMeInput,
  Session,
  type SignInInput,
} from "@denser/contracts";
import { connectSocket, type DenserSocket } from "./socket.js";

export type ApiClientOptions = {
  baseUrl: string;
  fetch?: typeof fetch;
  getCookieHeader?: () => Promise<string> | string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export class ApiConflictError extends ApiError {
  readonly conflict: DocumentConflictResponse;

  constructor(body: DocumentConflictResponse) {
    super("conflict", 409, body);
    this.name = "ApiConflictError";
    this.conflict = body;
  }
}

export class ApiConversationConflictError extends ApiError {
  readonly conflict: ConversationConflictResponse;

  constructor(body: ConversationConflictResponse) {
    super("conflict", 409, body);
    this.name = "ApiConversationConflictError";
    this.conflict = body;
  }
}

export class ApiMessageDraftConflictError extends ApiError {
  readonly draft: MessageDraftDto | null;

  constructor(body: { draft?: MessageDraftDto | null }) {
    super("conflict", 409, body);
    this.name = "ApiMessageDraftConflictError";
    this.draft = body.draft ?? null;
  }
}

export { SEED_ARTIFACT_ONBOARDING_NOTES };

export class ApiClient {
  readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly getCookieHeader: (() => Promise<string> | string) | undefined;
  private socket: DenserSocket | null = null;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.fetchImpl = options.fetch ?? fetch.bind(globalThis);
    this.getCookieHeader = options.getCookieHeader;
  }

  private async request(path: string, init?: RequestInit): Promise<Response> {
    const headers = new Headers(init?.headers);
    if (this.getCookieHeader) {
      const cookie = await this.getCookieHeader();
      if (cookie) headers.set("cookie", cookie);
    }
    return this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  }

  private async parseJson(res: Response): Promise<unknown> {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  async health(): Promise<{ ok: true }> {
    const res = await this.request("/api/health");
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("health failed", res.status, body);
    return HealthResponse.parse(body);
  }

  /** Anonymous — no session required. */
  async resolvePublicShare(token: string): Promise<PublicShareResolveResponse> {
    const res = await this.request(`/api/public/share/${encodeURIComponent(token)}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("resolve public share failed", res.status, body);
    return PublicShareResolveResponse.parse(body);
  }

  async session(): Promise<Session> {
    const res = await this.request("/api/auth/get-session");
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("session failed", res.status, body);
    if (!body || typeof body !== "object") {
      return Session.parse({});
    }
    const payload = body as { user?: Session["user"] };
    return Session.parse(payload.user ? { user: payload.user } : {});
  }

  async me(): Promise<MeResponse> {
    const res = await this.request("/api/me");
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("me failed", res.status, body);
    return MeResponse.parse(body);
  }

  async patchMe(input: PatchMeInput): Promise<MeResponse> {
    const payload = PatchMeInput.parse(input);
    const res = await this.request("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("patch me failed", res.status, body);
    return MeResponse.parse(body);
  }

  async signIn(input: SignInInput): Promise<void> {
    const res = await this.request("/api/auth/sign-in/username", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: input.username,
        password: input.password,
      }),
    });

    if (!res.ok) {
      throw new ApiError("sign-in failed", res.status, await this.parseJson(res));
    }
  }

  async signOut(): Promise<void> {
    const res = await this.request("/api/auth/sign-out", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (!res.ok) {
      throw new ApiError("sign-out failed", res.status, await this.parseJson(res));
    }
  }

  async home(): Promise<HomeResponse> {
    const res = await this.request("/api/home");
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("home failed", res.status, body);
    return HomeResponse.parse(body);
  }

  async createSpace(input: CreateSpaceInput): Promise<CreateSpaceResponse> {
    const res = await this.request("/api/spaces", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create space failed", res.status, body);
    return CreateSpaceResponse.parse(body);
  }

  async getSpace(spaceId: SpaceId): Promise<SpaceDetailResponse> {
    const res = await this.request(`/api/spaces/${spaceId}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get space failed", res.status, body);
    return SpaceDetailResponse.parse(body);
  }

  async patchSpace(spaceId: SpaceId, input: PatchSpaceInput): Promise<PatchSpaceResponse> {
    const res = await this.request(`/api/spaces/${spaceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("patch space failed", res.status, body);
    return PatchSpaceResponse.parse(body);
  }

  async enableSprints(spaceId: SpaceId): Promise<EnableSprintsResponse> {
    const res = await this.request(`/api/spaces/${spaceId}/sprints/enable`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("enable sprints failed", res.status, body);
    return EnableSprintsResponse.parse(body);
  }

  async startSprint(spaceId: SpaceId): Promise<EnableSprintsResponse> {
    const res = await this.request(`/api/spaces/${spaceId}/sprints/start`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("start sprint failed", res.status, body);
    return EnableSprintsResponse.parse(body);
  }

  async completeSprint(spaceId: SpaceId): Promise<EnableSprintsResponse> {
    const res = await this.request(`/api/spaces/${spaceId}/sprints/complete`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("complete sprint failed", res.status, body);
    return EnableSprintsResponse.parse(body);
  }

  async duplicateDocument(artifactId: ArtifactId): Promise<CreateDocumentResponse> {
    const res = await this.request(`/api/documents/${artifactId}/duplicate`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("duplicate document failed", res.status, body);
    return CreateDocumentResponse.parse(body);
  }

  async deleteSpace(spaceId: SpaceId): Promise<void> {
    const res = await this.request(`/api/spaces/${spaceId}`, { method: "DELETE" });
    if (!res.ok) {
      throw new ApiError("delete space failed", res.status, await this.parseJson(res));
    }
  }

  async addSpaceMember(
    spaceId: SpaceId,
    input: AddSpaceMemberInput,
  ): Promise<AddSpaceMemberResponse> {
    const res = await this.request(`/api/spaces/${spaceId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("add space member failed", res.status, body);
    return AddSpaceMemberResponse.parse(body);
  }

  async removeSpaceMember(spaceId: SpaceId, memberUserId: UserId): Promise<void> {
    const res = await this.request(`/api/spaces/${spaceId}/members/${memberUserId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new ApiError("remove space member failed", res.status, await this.parseJson(res));
    }
  }

  async patchDocumentType(
    documentTypeId: DocumentTypeId,
    input: PatchDocumentTypeInput,
  ): Promise<PatchDocumentTypeResponse> {
    const res = await this.request(`/api/document-types/${documentTypeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("patch document type failed", res.status, body);
    return PatchDocumentTypeResponse.parse(body);
  }

  async createDocument(input: CreateDocumentInput = {}): Promise<CreateDocumentResponse> {
    const res = await this.request("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create document failed", res.status, body);
    return CreateDocumentResponse.parse(body);
  }

  async getDocument(artifactId: ArtifactId): Promise<GetDocumentResponse> {
    const res = await this.request(`/api/documents/${artifactId}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get document failed", res.status, body);
    return GetDocumentResponse.parse(body);
  }

  async patchDocument(
    artifactId: ArtifactId,
    input: PatchDocumentInput,
  ): Promise<PatchDocumentResponse> {
    const res = await this.request(`/api/documents/${artifactId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (res.status === 409) {
      throw new ApiConflictError(DocumentConflictResponse.parse(body));
    }
    if (!res.ok) throw new ApiError("patch document failed", res.status, body);
    return PatchDocumentResponse.parse(body);
  }

  async deleteDocument(artifactId: ArtifactId): Promise<void> {
    const res = await this.request(`/api/documents/${artifactId}`, { method: "DELETE" });
    if (!res.ok) {
      throw new ApiError("delete document failed", res.status, await this.parseJson(res));
    }
  }

  async createConversation(
    input: CreateConversationInput = {},
  ): Promise<CreateConversationResponse> {
    const res = await this.request("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create conversation failed", res.status, body);
    return CreateConversationResponse.parse(body);
  }

  async getConversation(artifactId: ArtifactId): Promise<GetConversationResponse> {
    const res = await this.request(`/api/conversations/${artifactId}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get conversation failed", res.status, body);
    return GetConversationResponse.parse(body);
  }

  async patchConversation(
    artifactId: ArtifactId,
    input: PatchConversationInput,
  ): Promise<PatchConversationResponse> {
    const res = await this.request(`/api/conversations/${artifactId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (res.status === 409) {
      throw new ApiConversationConflictError(ConversationConflictResponse.parse(body));
    }
    if (!res.ok) throw new ApiError("patch conversation failed", res.status, body);
    return PatchConversationResponse.parse(body);
  }

  async deleteConversation(artifactId: ArtifactId): Promise<void> {
    const res = await this.request(`/api/conversations/${artifactId}`, { method: "DELETE" });
    if (!res.ok) {
      throw new ApiError("delete conversation failed", res.status, await this.parseJson(res));
    }
  }

  async refileArtifact(
    artifactId: ArtifactId,
    input: RefileArtifactInput,
  ): Promise<RefileArtifactResponse> {
    const res = await this.request(`/api/artifacts/${artifactId}/refile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (res.status === 409) {
      throw new ApiError(
        "refile artifact conflict",
        res.status,
        ArtifactConflictResponse.parse(body),
      );
    }
    if (!res.ok) throw new ApiError("refile artifact failed", res.status, body);
    return RefileArtifactResponse.parse(body);
  }

  async publishSpace(spaceId: SpaceId): Promise<PublishSpaceResponse> {
    const res = await this.request(`/api/spaces/${spaceId}/publish`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("publish space failed", res.status, body);
    return PublishSpaceResponse.parse(body);
  }

  async unpublishSpace(spaceId: SpaceId): Promise<PublishSpaceResponse> {
    const res = await this.request(`/api/spaces/${spaceId}/unpublish`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("unpublish space failed", res.status, body);
    return PublishSpaceResponse.parse(body);
  }

  async publishArtifact(artifactId: ArtifactId): Promise<PublishArtifactResponse> {
    const res = await this.request(`/api/artifacts/${artifactId}/publish`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("publish artifact failed", res.status, body);
    return PublishArtifactResponse.parse(body);
  }

  async unpublishArtifact(artifactId: ArtifactId): Promise<PublishArtifactResponse> {
    const res = await this.request(`/api/artifacts/${artifactId}/unpublish`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("unpublish artifact failed", res.status, body);
    return PublishArtifactResponse.parse(body);
  }

  async createRecording(input: CreateRecordingInput): Promise<CreateRecordingResponse> {
    const res = await this.request("/api/recordings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create recording failed", res.status, body);
    return CreateRecordingResponse.parse(body);
  }

  async createConversationRecording(
    conversationId: ArtifactId,
    input: CreateConversationRecordingInput,
  ): Promise<CreateConversationRecordingResponse> {
    const res = await this.request(`/api/conversations/${conversationId}/recordings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create conversation recording failed", res.status, body);
    return CreateConversationRecordingResponse.parse(body);
  }

  async createDocumentRecording(
    documentId: ArtifactId,
    input: CreateDocumentRecordingInput,
  ): Promise<CreateDocumentRecordingResponse> {
    const res = await this.request(`/api/documents/${documentId}/recordings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create document recording failed", res.status, body);
    return CreateDocumentRecordingResponse.parse(body);
  }

  async getRecording(artifactId: ArtifactId): Promise<GetRecordingResponse> {
    const res = await this.request(`/api/recordings/${artifactId}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get recording failed", res.status, body);
    return GetRecordingResponse.parse(body);
  }

  async getRecordingTranscription(
    artifactId: ArtifactId,
  ): Promise<GetRecordingTranscriptionResponse> {
    const res = await this.request(`/api/recordings/${artifactId}/transcription`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get recording transcription failed", res.status, body);
    return GetRecordingTranscriptionResponse.parse(body);
  }

  async getTranscription(transcriptionId: TranscriptionId): Promise<GetTranscriptionResponse> {
    const res = await this.request(`/api/transcriptions/${transcriptionId}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get transcription failed", res.status, body);
    return GetTranscriptionResponse.parse(body);
  }

  async createMeetingRoom(input: CreateMeetingRoomInput = {}): Promise<CreateMeetingRoomResponse> {
    const payload = CreateMeetingRoomInput.parse(input);
    const res = await this.request("/api/meeting-rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create meeting room failed", res.status, body);
    return CreateMeetingRoomResponse.parse(body);
  }

  async getMeetingRoom(artifactId: ArtifactId): Promise<GetMeetingRoomResponse> {
    const res = await this.request(`/api/meeting-rooms/${artifactId}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get meeting room failed", res.status, body);
    return GetMeetingRoomResponse.parse(body);
  }

  async patchMeetingRoom(
    artifactId: ArtifactId,
    input: PatchMeetingRoomInput,
  ): Promise<PatchMeetingRoomResponse> {
    const payload = PatchMeetingRoomInput.parse(input);
    const res = await this.request(`/api/meeting-rooms/${artifactId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("patch meeting room failed", res.status, body);
    return PatchMeetingRoomResponse.parse(body);
  }

  async listMeetings(meetingRoomArtifactId: ArtifactId): Promise<ListMeetingsResponse> {
    const res = await this.request(`/api/meeting-rooms/${meetingRoomArtifactId}/meetings`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list meetings failed", res.status, body);
    return ListMeetingsResponse.parse(body);
  }

  async startMeeting(
    meetingRoomArtifactId: ArtifactId,
    input: StartMeetingInput = {},
  ): Promise<StartMeetingResponse> {
    const payload = StartMeetingInput.parse(input);
    const res = await this.request(`/api/meeting-rooms/${meetingRoomArtifactId}/meetings/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("start meeting failed", res.status, body);
    return StartMeetingResponse.parse(body);
  }

  async getMeeting(meetingId: MeetingId): Promise<GetMeetingResponse> {
    const res = await this.request(`/api/meetings/${meetingId}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get meeting failed", res.status, body);
    return GetMeetingResponse.parse(body);
  }

  async getMeetingJoinCredentials(
    meetingId: MeetingId,
  ): Promise<GetMeetingJoinCredentialsResponse> {
    const res = await this.request(`/api/meetings/${meetingId}/join-credentials`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get meeting join credentials failed", res.status, body);
    return GetMeetingJoinCredentialsResponse.parse(body);
  }

  async endMeeting(meetingId: MeetingId): Promise<EndMeetingResponse> {
    const res = await this.request(`/api/meetings/${meetingId}/end`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("end meeting failed", res.status, body);
    return EndMeetingResponse.parse(body);
  }

  async joinMeeting(meetingId: MeetingId): Promise<{
    meeting: StartMeetingResponse["meeting"];
    attendee: ListMeetingAttendeesResponse["attendees"][number];
  }> {
    const res = await this.request(`/api/meetings/${meetingId}/join`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("join meeting failed", res.status, body);
    return body as {
      meeting: StartMeetingResponse["meeting"];
      attendee: ListMeetingAttendeesResponse["attendees"][number];
    };
  }

  async leaveMeeting(meetingId: MeetingId): Promise<EndMeetingResponse> {
    const res = await this.request(`/api/meetings/${meetingId}/leave`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("leave meeting failed", res.status, body);
    return EndMeetingResponse.parse(body);
  }

  async listMeetingAttendees(meetingId: MeetingId): Promise<ListMeetingAttendeesResponse> {
    const res = await this.request(`/api/meetings/${meetingId}/attendees`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list meeting attendees failed", res.status, body);
    return ListMeetingAttendeesResponse.parse(body);
  }

  async admitMeetingAttendee(
    meetingId: MeetingId,
    attendeeId: MeetingAttendeeId,
  ): Promise<{ attendee: ListMeetingAttendeesResponse["attendees"][number] }> {
    const res = await this.request(`/api/meetings/${meetingId}/attendees/${attendeeId}/admit`, {
      method: "POST",
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("admit attendee failed", res.status, body);
    return body as { attendee: ListMeetingAttendeesResponse["attendees"][number] };
  }

  async requestRecordingTranscription(
    artifactId: ArtifactId,
    input: RequestRecordingTranscriptionInput = {},
  ): Promise<RequestRecordingTranscriptionResponse> {
    const res = await this.request(`/api/recordings/${artifactId}/transcription`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("request recording transcription failed", res.status, body);
    return RequestRecordingTranscriptionResponse.parse(body);
  }

  async generateNotes(input: GenerateNotesInput): Promise<GenerateNotesResponse> {
    const res = await this.request(`/api/notes/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("generate notes failed", res.status, body);
    return GenerateNotesResponse.parse(body);
  }

  async getRecordingNotes(artifactId: ArtifactId): Promise<GetRecordingNotesResponse> {
    const res = await this.request(`/api/recordings/${artifactId}/notes`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get recording notes failed", res.status, body);
    return GetRecordingNotesResponse.parse(body);
  }

  async listComments(input: {
    parentKind: "recording";
    parentId: ArtifactId;
    cursor?: string;
    size?: number;
  }): Promise<ListCommentsResponse> {
    const query = ListCommentsQuery.parse(input);
    const params = new URLSearchParams();
    params.set("parentKind", query.parentKind);
    params.set("parentId", query.parentId);
    if (query.cursor) params.set("cursor", query.cursor);
    if (query.size !== undefined) params.set("size", String(query.size));
    const res = await this.request(`/api/comments?${params.toString()}`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list comments failed", res.status, body);
    return ListCommentsResponse.parse(body);
  }

  async postComment(input: {
    parentKind: "recording";
    parentId: ArtifactId;
    body: unknown;
    clientId: ClientId;
    timeOffsetMs?: number;
  }): Promise<PostCommentResponse> {
    const payload = PostCommentInput.parse(input);
    const res = await this.request("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("post comment failed", res.status, body);
    return PostCommentResponse.parse(body);
  }

  async deleteRecording(artifactId: ArtifactId): Promise<void> {
    const res = await this.request(`/api/recordings/${artifactId}`, { method: "DELETE" });
    if (!res.ok) {
      throw new ApiError("delete recording failed", res.status, await this.parseJson(res));
    }
  }

  async createRecordingRefAttachment(
    input: CreateRecordingRefAttachmentInput,
  ): Promise<CreateRecordingRefAttachmentResponse> {
    const res = await this.request("/api/attachments/recording-refs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create recording-ref attachment failed", res.status, body);
    return CreateRecordingRefAttachmentResponse.parse(body);
  }

  async listDirectConversations(rootSpaceId: SpaceId): Promise<ListDirectConversationsResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/direct-conversations`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list direct conversations failed", res.status, body);
    return ListDirectConversationsResponse.parse(body);
  }

  async hideDirectConversation(
    conversationId: ArtifactId,
  ): Promise<DirectConversationSidebarPreferenceResponse> {
    const res = await this.request(`/api/conversations/${conversationId}/hide`, { method: "POST" });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("hide direct conversation failed", res.status, body);
    return DirectConversationSidebarPreferenceResponse.parse(body);
  }

  async unhideDirectConversation(
    conversationId: ArtifactId,
  ): Promise<DirectConversationSidebarPreferenceResponse> {
    const res = await this.request(`/api/conversations/${conversationId}/unhide`, {
      method: "POST",
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("unhide direct conversation failed", res.status, body);
    return DirectConversationSidebarPreferenceResponse.parse(body);
  }

  async listDeliveredAttachments(
    conversationId: ArtifactId,
  ): Promise<ListDeliveredAttachmentsResponse> {
    const res = await this.request(`/api/conversations/${conversationId}/delivered-attachments`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list delivered attachments failed", res.status, body);
    return ListDeliveredAttachmentsResponse.parse(body);
  }

  async releaseDeliveredAttachment(
    conversationId: ArtifactId,
    attachmentId: AttachmentId,
  ): Promise<void> {
    const res = await this.request(
      `/api/conversations/${conversationId}/delivered-attachments/${attachmentId}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      throw new ApiError(
        "release delivered attachment failed",
        res.status,
        await this.parseJson(res),
      );
    }
  }

  async getUnreadSummary(rootSpaceId: SpaceId): Promise<GetUnreadSummaryResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/unread-summary`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get unread summary failed", res.status, body);
    return GetUnreadSummaryResponse.parse(body);
  }

  async listSidebarPins(rootSpaceId: SpaceId): Promise<ListSidebarPinsResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/sidebar-pins`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list sidebar pins failed", res.status, body);
    return ListSidebarPinsResponse.parse(body);
  }

  async pinSidebarSpace(rootSpaceId: SpaceId, spaceId: SpaceId): Promise<void> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/sidebar-pins/${spaceId}`, {
      method: "PUT",
    });
    if (!res.ok) {
      throw new ApiError("pin sidebar space failed", res.status, await this.parseJson(res));
    }
  }

  async unpinSidebarSpace(rootSpaceId: SpaceId, spaceId: SpaceId): Promise<void> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/sidebar-pins/${spaceId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new ApiError("unpin sidebar space failed", res.status, await this.parseJson(res));
    }
  }

  async listSidebarSectionPreferences(
    rootSpaceId: SpaceId,
  ): Promise<ListSidebarSectionPreferencesResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/sidebar-section-preferences`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list sidebar section preferences failed", res.status, body);
    return ListSidebarSectionPreferencesResponse.parse(body);
  }

  async updateSidebarSectionPreference(
    rootSpaceId: SpaceId,
    spaceId: SpaceId,
    input: UpdateSidebarSectionPreferenceInput,
  ): Promise<SidebarSectionPreference> {
    const payload = UpdateSidebarSectionPreferenceInput.parse(input);
    const res = await this.request(
      `/api/root-spaces/${rootSpaceId}/sidebar-section-preferences/${spaceId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("update sidebar section preference failed", res.status, body);
    const parsed = PutSidebarSectionPreferenceResponse.parse(body);
    return parsed.preference;
  }

  async getConversationUnread(
    conversationId: ArtifactId,
  ): Promise<{ summary: UnreadConversationSummary }> {
    const res = await this.request(`/api/conversations/${conversationId}/unread`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get conversation unread failed", res.status, body);
    const parsed = body as { summary?: unknown };
    return { summary: UnreadConversationSummary.parse(parsed.summary) };
  }

  async markConversationRead(
    conversationId: ArtifactId,
    input: { messageId?: MessageId } = {},
  ): Promise<MarkConversationReadResponse> {
    const res = await this.request(`/api/conversations/${conversationId}/read`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("mark conversation read failed", res.status, body);
    return MarkConversationReadResponse.parse(body);
  }

  async createOrOpenDirectConversation(
    input: CreateDirectConversationInput,
  ): Promise<CreateDirectConversationResponse> {
    const res = await this.request("/api/direct-conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("create direct conversation failed", res.status, body);
    return CreateDirectConversationResponse.parse(body);
  }

  async listMessages(
    conversationId: ArtifactId,
    input: {
      cursor?: string;
      size?: number;
      direction?: "next" | "prev";
      around?: MessageId;
    } = {},
  ): Promise<ListMessagesResponse> {
    const query = ListMessagesQuery.parse({
      conversationId,
      ...input,
    });
    const params = new URLSearchParams();
    if (query.cursor) params.set("cursor", query.cursor);
    if (query.around) params.set("around", query.around);
    if (query.size !== undefined) params.set("size", String(query.size));
    if (query.direction) params.set("direction", query.direction);

    const res = await this.request(
      `/api/conversations/${conversationId}/messages?${params.toString()}`,
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list messages failed", res.status, body);
    return ListMessagesResponse.parse(body);
  }

  async listThreadMessages(
    conversationId: ArtifactId,
    threadId: MessageId,
    input: {
      cursor?: string;
      size?: number;
      direction?: "next" | "prev";
    } = {},
  ): Promise<ListMessagesResponse> {
    const query = ListThreadMessagesQuery.parse({
      conversationId,
      threadId,
      ...input,
    });
    const params = new URLSearchParams();
    if (query.cursor) params.set("cursor", query.cursor);
    if (query.size !== undefined) params.set("size", String(query.size));
    if (query.direction) params.set("direction", query.direction);

    const res = await this.request(
      `/api/conversations/${conversationId}/messages/${threadId}/thread?${params.toString()}`,
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list thread messages failed", res.status, body);
    return ListMessagesResponse.parse(body);
  }

  async startConversationUpload(
    conversationId: ArtifactId,
    input: StartConversationUploadInput,
  ): Promise<StartConversationUploadResponse> {
    const payload = StartConversationUploadInput.parse(input);
    const res = await this.request(`/api/conversations/${conversationId}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("start conversation upload failed", res.status, body);
    return StartConversationUploadResponse.parse(body);
  }

  async listDraftAttachments(
    conversationId: ArtifactId,
    input: { threadId?: MessageId | null } = {},
  ): Promise<{ attachments: AttachmentDto[] }> {
    const params = new URLSearchParams();
    if (input.threadId) params.set("threadId", input.threadId);
    const query = params.toString();
    const res = await this.request(
      `/api/conversations/${conversationId}/attachments${query ? `?${query}` : ""}`,
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list draft attachments failed", res.status, body);
    const parsed = body as { attachments?: unknown[] };
    const rows = Array.isArray(parsed.attachments) ? parsed.attachments : [];
    return {
      attachments: rows.map((row) => AttachmentDto.parse(row)),
    };
  }

  async uploadConversationPart(
    conversationId: ArtifactId,
    uploadId: string,
    part: number,
    data: Uint8Array,
  ): Promise<void> {
    const res = await this.request(
      `/api/conversations/${conversationId}/attachments/${uploadId}?part=${part}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/octet-stream" },
        body: data as BodyInit,
      },
    );
    if (!res.ok) {
      throw new ApiError("upload conversation part failed", res.status, await this.parseJson(res));
    }
  }

  async completeConversationUpload(
    conversationId: ArtifactId,
    uploadId: string,
  ): Promise<CompleteConversationUploadResponse> {
    const res = await this.request(
      `/api/conversations/${conversationId}/attachments/${uploadId}/complete`,
      { method: "POST" },
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("complete conversation upload failed", res.status, body);
    return CompleteConversationUploadResponse.parse(body);
  }

  async abortConversationUpload(conversationId: ArtifactId, uploadId: string): Promise<void> {
    const res = await this.request(`/api/conversations/${conversationId}/attachments/${uploadId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new ApiError("abort conversation upload failed", res.status, await this.parseJson(res));
    }
  }

  async startSpaceUpload(
    spaceId: SpaceId,
    input: StartSpaceUploadInput,
  ): Promise<StartSpaceUploadResponse> {
    const payload = StartSpaceUploadInput.parse(input);
    const res = await this.request(`/api/spaces/${spaceId}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("start space upload failed", res.status, body);
    return StartSpaceUploadResponse.parse(body);
  }

  async uploadSpacePart(
    spaceId: SpaceId,
    uploadId: string,
    part: number,
    data: Uint8Array,
  ): Promise<void> {
    const res = await this.request(`/api/spaces/${spaceId}/attachments/${uploadId}?part=${part}`, {
      method: "PUT",
      headers: { "Content-Type": "application/octet-stream" },
      body: data as BodyInit,
    });
    if (!res.ok) {
      throw new ApiError("upload space part failed", res.status, await this.parseJson(res));
    }
  }

  async completeSpaceUpload(
    spaceId: SpaceId,
    uploadId: string,
  ): Promise<CompleteSpaceUploadResponse> {
    const res = await this.request(`/api/spaces/${spaceId}/attachments/${uploadId}/complete`, {
      method: "POST",
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("complete space upload failed", res.status, body);
    return CompleteSpaceUploadResponse.parse(body);
  }

  async abortSpaceUpload(spaceId: SpaceId, uploadId: string): Promise<void> {
    const res = await this.request(`/api/spaces/${spaceId}/attachments/${uploadId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new ApiError("abort space upload failed", res.status, await this.parseJson(res));
    }
  }

  async getMessageDraft(
    conversationId: ArtifactId,
    input: { threadId?: MessageId | null } = {},
  ): Promise<{ draft: MessageDraftDto | null }> {
    const params = new URLSearchParams();
    if (input.threadId) params.set("threadId", input.threadId);
    const query = params.toString();
    const res = await this.request(
      `/api/conversations/${conversationId}/draft${query ? `?${query}` : ""}`,
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("get message draft failed", res.status, body);
    const parsed = body as { draft?: unknown };
    return {
      draft: parsed.draft ? MessageDraftDto.parse(parsed.draft) : null,
    };
  }

  async upsertMessageDraft(
    conversationId: ArtifactId,
    input: UpsertMessageDraftInput,
  ): Promise<{ draft: MessageDraftDto; created: boolean }> {
    const payload = UpsertMessageDraftInput.parse(input);
    const res = await this.request(`/api/conversations/${conversationId}/draft`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (res.status === 409) {
      const conflict = body as { draft?: MessageDraftDto | null };
      throw new ApiMessageDraftConflictError(conflict);
    }
    if (!res.ok) throw new ApiError("upsert message draft failed", res.status, body);
    const parsed = body as { draft: unknown };
    return { draft: MessageDraftDto.parse(parsed.draft), created: res.status === 201 };
  }

  async deleteMessageDraft(
    conversationId: ArtifactId,
    input: { threadId?: MessageId | null; version?: number } = {},
  ): Promise<void> {
    const params = new URLSearchParams();
    if (input.threadId) params.set("threadId", input.threadId);
    if (input.version !== undefined) params.set("version", String(input.version));
    const query = params.toString();
    const res = await this.request(
      `/api/conversations/${conversationId}/draft${query ? `?${query}` : ""}`,
      { method: "DELETE" },
    );
    const body = await this.parseJson(res);
    if (res.status === 409) {
      const conflict = body as { draft?: MessageDraftDto | null };
      throw new ApiMessageDraftConflictError(conflict);
    }
    if (res.status === 404) {
      return;
    }
    if (!res.ok) {
      throw new ApiError("delete message draft failed", res.status, body);
    }
  }

  async postMessage(
    conversationId: ArtifactId,
    input: {
      body?: unknown;
      clientId: ClientId;
      quotesId?: MessageId | null;
      threadId?: MessageId | null;
      attachmentIds?: AttachmentId[];
      poll?: CreatePollInput;
    },
  ): Promise<PostMessageResponse> {
    const payload = PostMessageInput.parse({
      conversationId,
      ...input,
    });
    const res = await this.request(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("post message failed", res.status, body);
    return PostMessageResponse.parse(body);
  }

  async editMessage(
    conversationId: ArtifactId,
    messageId: MessageId,
    input: { body: unknown },
  ): Promise<PostMessageResponse> {
    const payload = EditMessageInput.parse(input);
    const res = await this.request(`/api/conversations/${conversationId}/messages/${messageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("edit message failed", res.status, body);
    return PostMessageResponse.parse(body);
  }

  async deleteMessage(
    conversationId: ArtifactId,
    messageId: MessageId,
  ): Promise<PostMessageResponse> {
    const res = await this.request(`/api/conversations/${conversationId}/messages/${messageId}`, {
      method: "DELETE",
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("delete message failed", res.status, body);
    return PostMessageResponse.parse(body);
  }

  async toggleReaction(
    conversationId: ArtifactId,
    messageId: MessageId,
    input: ToggleReactionInput,
  ): Promise<ToggleReactionResponse> {
    const payload = ToggleReactionInput.parse(input);
    const res = await this.request(
      `/api/conversations/${conversationId}/messages/${messageId}/reactions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("toggle reaction failed", res.status, body);
    return ToggleReactionResponse.parse(body);
  }

  async toggleRecordingReaction(
    recordingId: ArtifactId,
    input: ToggleReactionInput,
  ): Promise<ToggleRecordingReactionResponse> {
    const payload = ToggleReactionInput.parse(input);
    const res = await this.request(`/api/recordings/${recordingId}/reactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("toggle recording reaction failed", res.status, body);
    return ToggleRecordingReactionResponse.parse(body);
  }

  async listScheduledMessages(conversationId: ArtifactId): Promise<ListScheduledMessagesResponse> {
    const res = await this.request(`/api/conversations/${conversationId}/scheduled-messages`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list scheduled messages failed", res.status, body);
    return ListScheduledMessagesResponse.parse(body);
  }

  async scheduleMessage(
    conversationId: ArtifactId,
    input: ScheduleMessageInput,
  ): Promise<ScheduleMessageResponse> {
    const payload = ScheduleMessageInput.parse(input);
    const res = await this.request(`/api/conversations/${conversationId}/scheduled-messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("schedule message failed", res.status, body);
    return ScheduleMessageResponse.parse(body);
  }

  async updateScheduledMessage(
    conversationId: ArtifactId,
    jobId: ScheduledJobId,
    input: UpdateScheduledMessageInput,
  ): Promise<ScheduleMessageResponse> {
    const payload = UpdateScheduledMessageInput.parse(input);
    const res = await this.request(
      `/api/conversations/${conversationId}/scheduled-messages/${jobId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("update scheduled message failed", res.status, body);
    return ScheduleMessageResponse.parse(body);
  }

  async cancelScheduledMessage(
    conversationId: ArtifactId,
    jobId: ScheduledJobId,
  ): Promise<ScheduleMessageResponse> {
    const res = await this.request(
      `/api/conversations/${conversationId}/scheduled-messages/${jobId}`,
      { method: "DELETE" },
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("cancel scheduled message failed", res.status, body);
    return ScheduleMessageResponse.parse(body);
  }

  async listWorkspaceDrafts(rootSpaceId: SpaceId): Promise<ListDraftOutboxResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/drafts`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list workspace drafts failed", res.status, body);
    return ListDraftOutboxResponse.parse(body);
  }

  async countWorkspaceDrafts(rootSpaceId: SpaceId): Promise<DraftOutboxCountResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/drafts/count`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("count workspace drafts failed", res.status, body);
    return DraftOutboxCountResponse.parse(body);
  }

  async listWorkspaceScheduledMessages(rootSpaceId: SpaceId): Promise<ListScheduledOutboxResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/scheduled-messages`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("list workspace scheduled messages failed", res.status, body);
    return ListScheduledOutboxResponse.parse(body);
  }

  async countWorkspaceScheduledMessages(
    rootSpaceId: SpaceId,
  ): Promise<ScheduledOutboxCountResponse> {
    const res = await this.request(`/api/root-spaces/${rootSpaceId}/scheduled-messages/count`);
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("count workspace scheduled messages failed", res.status, body);
    return ScheduledOutboxCountResponse.parse(body);
  }

  async votePoll(
    conversationId: ArtifactId,
    messageId: MessageId,
    input: VotePollInput,
  ): Promise<VotePollResponse> {
    const payload = VotePollInput.parse(input);
    const res = await this.request(
      `/api/conversations/${conversationId}/messages/${messageId}/poll/vote`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const body = await this.parseJson(res);
    if (!res.ok) throw new ApiError("vote poll failed", res.status, body);
    return VotePollResponse.parse(body);
  }

  async connectRealtime(): Promise<DenserSocket> {
    if (this.socket?.connected) return this.socket;
    const cookieHeader = this.getCookieHeader ? await this.getCookieHeader() : undefined;
    this.socket = await connectSocket({
      baseUrl: this.baseUrl,
      ...(cookieHeader ? { cookieHeader } : {}),
    });
    return this.socket;
  }
}

export function createApiClient(options: ApiClientOptions): ApiClient {
  return new ApiClient(options);
}
