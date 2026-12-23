import assert from "node:assert/strict";
import { test } from "node:test";
import type { MeetingAttendeeView, MeetingRoomView, MeetingView } from "@denser/contracts";
import {
  applyJoinPolicy,
  applyMeetingAttendeeUpdated,
  applyMeetingUpdated,
  buildHistoryView,
  buildJoinPolicyPatchInput,
  buildLobbyView,
  didMeetingEnd,
  formatInCallSummary,
  formatLocalName,
  formatMeetingTime,
  isJoinPolicyKnock,
  isMeetingHost,
  joinPolicyLabel,
  mapInCallAttendees,
  mapLobbyAttendees,
  mapPresentAttendees,
  micLevelBarHeights,
  resolveLobbyAttendees,
  resolveLobbyPhase,
  resolveRecordingActive,
  toggleJoinPolicy,
  type BuildHistoryViewInput,
  type BuildLobbyViewInput,
} from "./lobby-view.js";

const attendee = (
  partial: Partial<MeetingAttendeeView> & Pick<MeetingAttendeeView, "id" | "userId">,
): MeetingAttendeeView => ({
  meetingId: "meeting-1" as MeetingAttendeeView["meetingId"],
  name: "Guest",
  joinedAt: null,
  leftAt: null,
  admitted: false,
  admitState: "waiting",
  media: { cameraOn: true, micOn: true, isScreenSharing: false },
  ...partial,
});

test("knock join moves a guest to waiting_admit", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: true,
    myAttendee: attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"] }),
  });
  assert.equal(phase, "waiting_admit");
});

test("admitted guest is no longer waiting and can join", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: true,
    myAttendee: attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  });
  assert.equal(phase, "live_knock");
});

test("rejected guest leaves the waiting state", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: true,
    myAttendee: attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      admitState: "rejected",
    }),
  });
  assert.equal(phase, "live_knock");
});

test("open join is unchanged: live open room, no waiting", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "open",
    waitingToJoin: false,
    myAttendee: attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      admitted: true,
      admitState: "joined",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  });
  assert.equal(phase, "live_open");
});

test("host in a live knock room is not waiting", () => {
  const phase = resolveLobbyPhase({
    isHost: true,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: false,
    myAttendee: null,
  });
  assert.equal(phase, "live_open");
});

test("admit removes an attendee from the waiting list", () => {
  const waiting = mapLobbyAttendees([
    attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"], name: "Ana" }),
  ]);
  assert.equal(waiting.length, 1);
  assert.equal(waiting[0]?.admitted, false);
  assert.equal(waiting[0]?.name, "Ana");

  const admitted = mapLobbyAttendees([
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: "Ana",
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  ]);
  assert.equal(admitted.length, 1);
  assert.equal(admitted[0]?.admitted, true);
});

test("attendees who left are dropped and a missing name falls back", () => {
  const mapped = mapLobbyAttendees([
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: null,
    }),
    attendee({
      id: "att-2" as MeetingAttendeeView["id"],
      userId: "user-2" as MeetingAttendeeView["userId"],
      leftAt: "2026-12-19T18:05:00.000Z",
    }),
  ]);
  assert.equal(mapped.length, 1);
  assert.equal(mapped[0]?.name, "Participant");
});

test("join-policy toggle flips open to knock and back", () => {
  assert.equal(toggleJoinPolicy("open"), "knock");
  assert.equal(toggleJoinPolicy("knock"), "open");
});

test("knock-to-join switch renders checked only when the policy is knock", () => {
  assert.equal(isJoinPolicyKnock("knock"), true);
  assert.equal(isJoinPolicyKnock("open"), false);
});

test("join-policy label matches the lobby panel copy", () => {
  assert.equal(joinPolicyLabel("knock"), "Private meeting · knock to enter");
  assert.equal(joinPolicyLabel("open"), "Open meeting");
});

test("guest phase flips with the join policy while live", () => {
  const base = {
    isHost: false,
    live: true,
    waitingToJoin: false,
    myAttendee: null,
  };
  assert.equal(resolveLobbyPhase({ ...base, joinPolicy: "open" }), "live_open");
  assert.equal(resolveLobbyPhase({ ...base, joinPolicy: "knock" }), "live_knock");
});

test("host phase stays live_open under both join policies", () => {
  const base = {
    isHost: true,
    live: true,
    waitingToJoin: false,
    myAttendee: null,
  };
  assert.equal(resolveLobbyPhase({ ...base, joinPolicy: "open" }), "live_open");
  assert.equal(resolveLobbyPhase({ ...base, joinPolicy: "knock" }), "live_open");
});

test("waiting guest still waits when the policy flips to open", () => {
  // Flipping the policy to open does not admit anyone already waiting.
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "open",
    waitingToJoin: true,
    myAttendee: attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"] }),
  });
  assert.equal(phase, "waiting_admit");
});

test("join-policy patch carries the policy and the room version", () => {
  assert.deepEqual(buildJoinPolicyPatchInput(3, "knock"), { joinPolicy: "knock", version: 3 });
  assert.deepEqual(buildJoinPolicyPatchInput(7, "open"), { joinPolicy: "open", version: 7 });
});

test("optimistic join-policy update only changes the policy", () => {
  const room = { joinPolicy: "open", version: 3 } as MeetingRoomView;
  const updated = applyJoinPolicy(room, "knock");
  assert.equal(updated.joinPolicy, "knock");
  assert.equal(updated.version, 3);
  assert.equal(room.joinPolicy, "open");
});

test("lobby shows only people already in the call, never anyone waiting", () => {
  const present = mapPresentAttendees([
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: "Ana",
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
    attendee({ id: "att-2" as MeetingAttendeeView["id"], userId: "user-2" as MeetingAttendeeView["userId"], name: "Bob" }),
  ]);
  assert.equal(present.length, 1);
  assert.equal(present[0]?.name, "Ana");
});

test("in-call mapping keeps the waiting state for the People panel", () => {
  const mapped = mapInCallAttendees([
    attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"], name: "Ana" }),
    attendee({
      id: "att-2" as MeetingAttendeeView["id"],
      userId: "user-2" as MeetingAttendeeView["userId"],
      name: "Bob",
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  ]);
  assert.equal(mapped.length, 2);
  assert.equal(mapped[0]?.waiting, true);
  assert.equal(mapped[0]?.admitted, false);
  assert.equal(mapped[1]?.waiting, false);
  assert.equal(mapped[1]?.admitted, true);
});

const meeting = (
  partial: Partial<MeetingView> & Pick<MeetingView, "id">,
): MeetingView => ({
  meetingRoomArtifactId: "room-1" as MeetingView["meetingRoomArtifactId"],
  status: "live",
  startedBy: null,
  startedAt: "2026-12-20T19:00:00.000Z",
  endedAt: null,
  recordingArtifactId: null,
  transcriptionId: null,
  notesArtifactId: null,
  transcriptionStatus: "none",
  notesStatus: "none",
  livekitRoomName: null,
  recordSession: null,
  transcribe: null,
  generateNotes: null,
  ...partial,
});

test("meeting start event prepends the new live meeting", () => {
  const ended = meeting({ id: "meeting-0" as MeetingView["id"], status: "ended", endedAt: "2026-12-19T18:00:00.000Z" });
  const next = applyMeetingUpdated([ended], meeting({ id: "meeting-1" as MeetingView["id"] }));
  assert.equal(next.length, 2);
  assert.equal(next[0]?.id, "meeting-1");
  assert.equal(next[0]?.status, "live");
  assert.equal(next[1]?.id, "meeting-0");
});

test("meeting end event flips the live meeting to ended in place", () => {
  const live = meeting({ id: "meeting-1" as MeetingView["id"] });
  const ended = meeting({ id: "meeting-0" as MeetingView["id"], status: "ended", endedAt: "2026-12-19T18:00:00.000Z" });
  const next = applyMeetingUpdated(
    [live, ended],
    meeting({ id: "meeting-1" as MeetingView["id"], status: "ended", endedAt: "2026-12-20T19:30:00.000Z" }),
  );
  assert.equal(next.length, 2);
  assert.equal(next[0]?.status, "ended");
  assert.equal(next[0]?.endedAt, "2026-12-20T19:30:00.000Z");
  assert.equal(next[1]?.id, "meeting-0");
});

test("attendee knock event appends the waiting guest", () => {
  const next = applyMeetingAttendeeUpdated(
    [],
    attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"], name: "David" }),
  );
  assert.equal(next.length, 1);
  assert.equal(next[0]?.name, "David");
  assert.equal(next[0]?.admitState, "waiting");
});

test("admit event flips the waiting guest to admitted and keeps the known name", () => {
  const current = [
    attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"], name: "David" }),
  ];
  const next = applyMeetingAttendeeUpdated(
    current,
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: null,
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-20T19:05:00.000Z",
    }),
  );
  assert.equal(next.length, 1);
  assert.equal(next[0]?.admitted, true);
  assert.equal(next[0]?.admitState, "admitted");
  assert.equal(next[0]?.name, "David");
});

test("leave event marks the attendee left", () => {
  const current = [
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: "David",
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  ];
  const next = applyMeetingAttendeeUpdated(
    current,
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: "David",
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
      leftAt: "2026-12-20T19:10:00.000Z",
    }),
  );
  assert.equal(next.length, 1);
  assert.equal(next[0]?.leftAt, "2026-12-20T19:10:00.000Z");
});

test("meeting end returns the host lobby to idle and clears the attendee list", () => {
  const live = meeting({ id: "meeting-1" as MeetingView["id"] });
  const ended = meeting({
    id: "meeting-1" as MeetingView["id"],
    status: "ended",
    endedAt: "2026-12-20T19:30:00.000Z",
  });
  const inCall = [
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: "Alice",
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  ];
  const host = {
    isHost: true,
    live: true,
    joinPolicy: "knock" as const,
    waitingToJoin: false,
    myAttendee: null,
  };
  // While live the host sees the people in the call.
  assert.equal(resolveLobbyPhase(host), "live_open");
  assert.equal(resolveLobbyAttendees(live, inCall).length, 1);
  // The end event flips the cached meeting; the lobby goes idle and the list clears.
  const next = applyMeetingUpdated([live], ended);
  assert.equal(next[0]?.status, "ended");
  assert.equal(resolveLobbyPhase({ ...host, live: false }), "idle_host");
  assert.deepEqual(resolveLobbyAttendees(null, inCall), []);
});

test("meeting end returns the guest lobby to idle", () => {
  assert.equal(
    resolveLobbyPhase({
      isHost: false,
      live: false,
      joinPolicy: "knock",
      waitingToJoin: false,
      myAttendee: null,
    }),
    "idle_guest",
  );
});

test("didMeetingEnd is true only once the meeting is over", () => {
  const id = "meeting-1" as MeetingView["id"];
  assert.equal(didMeetingEnd(meeting({ id, status: "ended" })), true);
  assert.equal(didMeetingEnd(meeting({ id, status: "cancelled" })), true);
  assert.equal(didMeetingEnd(meeting({ id })), false);
  assert.equal(didMeetingEnd(meeting({ id, status: "scheduled" })), false);
});

const room = (partial: Partial<MeetingRoomView> = {}): MeetingRoomView =>
  ({
    title: "Standup room",
    joinPolicy: "open",
    ...partial,
  }) as MeetingRoomView;

const lobbyInput = (partial: Partial<BuildLobbyViewInput> = {}): BuildLobbyViewInput => ({
  isRoomPending: false,
  isRoomError: false,
  room: room(),
  live: null,
  isHost: false,
  waitingToJoin: false,
  myAttendee: null,
  displayName: null,
  cameraOn: true,
  micOn: true,
  attendees: [],
  previewStream: null,
  acting: false,
  actingAttendeeId: null,
  ...partial,
});

test("lobby view is loading while the room loads", () => {
  const view = buildLobbyView(lobbyInput({ isRoomPending: true }));
  assert.equal(view.phase, "loading");
  assert.equal(view.roomTitle, "Meeting room");
  assert.equal(view.joinPolicy, "open");
  assert.deepEqual(view.attendees, []);
  assert.equal(view.canManageAttendees, false);
});

test("lobby view is an error when the room fails to load", () => {
  const view = buildLobbyView(lobbyInput({ isRoomError: true, room: undefined }));
  assert.equal(view.phase, "error");
  assert.equal(view.errorMessage, "Couldn’t load this meeting room.");
  assert.equal(view.acting, false);
});

test("lobby view shows the idle host before the meeting starts", () => {
  const view = buildLobbyView(lobbyInput({ isHost: true }));
  assert.equal(view.phase, "idle_host");
  assert.equal(view.roomTitle, "Standup room");
  assert.equal(view.canManageAttendees, true);
});

test("lobby view shows the waiting guest while their knock is unanswered", () => {
  const live = meeting({ id: "meeting-1" as MeetingView["id"] });
  const view = buildLobbyView(
    lobbyInput({
      room: room({ joinPolicy: "knock" }),
      live,
      waitingToJoin: true,
      myAttendee: attendee({
        id: "att-1" as MeetingAttendeeView["id"],
        userId: "user-1" as MeetingAttendeeView["userId"],
      }),
      attendees: [
        attendee({
          id: "att-1" as MeetingAttendeeView["id"],
          userId: "user-1" as MeetingAttendeeView["userId"],
          name: "David",
        }),
      ],
    }),
  );
  assert.equal(view.phase, "waiting_admit");
  // Waiting guests never appear in the lobby attendee list.
  assert.deepEqual(view.attendees, []);
});

test("lobby view shows the people already in a live open meeting", () => {
  const live = meeting({ id: "meeting-1" as MeetingView["id"] });
  const view = buildLobbyView(
    lobbyInput({
      live,
      actingAttendeeId: "att-2" as MeetingAttendeeView["id"],
      attendees: [
        attendee({
          id: "att-1" as MeetingAttendeeView["id"],
          userId: "user-1" as MeetingAttendeeView["userId"],
          name: "Ana",
          admitted: true,
          admitState: "admitted",
          joinedAt: "2026-12-20T19:00:00.000Z",
        }),
        attendee({
          id: "att-2" as MeetingAttendeeView["id"],
          userId: "user-2" as MeetingAttendeeView["userId"],
          name: "Bob",
        }),
      ],
    }),
  );
  assert.equal(view.phase, "live_open");
  assert.equal(view.attendees.length, 1);
  assert.equal(view.attendees[0]?.name, "Ana");
  assert.equal(view.actingAttendeeId, "att-2");
  assert.equal(view.previewStream, null);
});

const historyInput = (partial: Partial<BuildHistoryViewInput> = {}): BuildHistoryViewInput => ({
  isMeetingsPending: false,
  isRoomPending: false,
  isMeetingsError: false,
  room: room(),
  meetings: [],
  ...partial,
});

test("history view is loading while meetings or the room load", () => {
  assert.equal(buildHistoryView(historyInput({ isMeetingsPending: true })).state, "loading");
  assert.equal(buildHistoryView(historyInput({ isRoomPending: true })).state, "loading");
});

test("history view is an error when meetings fail to load", () => {
  const view = buildHistoryView(historyInput({ isMeetingsError: true }));
  assert.equal(view.state, "error");
  assert.equal(view.errorMessage, "Couldn’t load meetings.");
});

test("history view is empty when the room has no meetings", () => {
  const view = buildHistoryView(historyInput({ meetings: [] }));
  assert.equal(view.state, "empty");
  assert.deepEqual(view.meetings, []);
});

test("history view maps meetings to rows with formatted times", () => {
  const view = buildHistoryView(
    historyInput({
      meetings: [
        meeting({
          id: "meeting-1" as MeetingView["id"],
          status: "ended",
          endedAt: "2026-12-20T19:30:00.000Z",
          recordingArtifactId: "rec-1",
          transcriptionStatus: "ready",
        }),
        meeting({ id: "meeting-2" as MeetingView["id"], status: "live" }),
      ],
    }),
  );
  assert.equal(view.state, "ready");
  assert.equal(view.roomTitle, "Standup room");
  assert.equal(view.meetings.length, 2);
  assert.equal(view.meetings[0]?.id, "meeting-1");
  assert.equal(typeof view.meetings[0]?.startedAtLabel, "string");
  assert.equal(typeof view.meetings[0]?.endedAtLabel, "string");
  assert.equal(view.meetings[0]?.recordingArtifactId, "rec-1");
  assert.equal(view.meetings[0]?.transcriptionStatus, "ready");
  assert.equal(view.meetings[1]?.endedAtLabel, null);
});

test("formatMeetingTime returns null without a value and a label with one", () => {
  assert.equal(formatMeetingTime(null), null);
  assert.equal(formatMeetingTime(undefined), null);
  const label = formatMeetingTime("2026-12-20T19:00:00.000Z");
  assert.equal(typeof label, "string");
  assert.ok((label ?? "").length > 0);
});

test("isMeetingHost matches the host list and the creator", () => {
  const creator = "user-creator" as MeetingRoomView["createdBy"];
  const host = "user-host" as MeetingRoomView["createdBy"];
  const guest = "user-guest" as MeetingRoomView["createdBy"];
  const testRoom = room({ hostUserIds: [host], createdBy: creator });
  assert.equal(isMeetingHost(testRoom, host), true);
  assert.equal(isMeetingHost(testRoom, creator), true);
  assert.equal(isMeetingHost(testRoom, guest), false);
  assert.equal(isMeetingHost(null, host), false);
  assert.equal(isMeetingHost(testRoom, undefined), false);
});

test("resolveRecordingActive falls back from the live meeting to the room", () => {
  const live = meeting({ id: "meeting-1" as MeetingView["id"] });
  const testRoom = room();
  assert.equal(resolveRecordingActive(null, null), false);
  assert.equal(resolveRecordingActive(null, testRoom), false);
  assert.equal(
    resolveRecordingActive(meeting({ id: "meeting-1" as MeetingView["id"], recordSession: true }), testRoom),
    true,
  );
  assert.equal(
    resolveRecordingActive(live, room({ transcribe: true })),
    true,
  );
  // A live meeting that explicitly disables capture overrides the room.
  assert.equal(
    resolveRecordingActive(meeting({ id: "meeting-1" as MeetingView["id"], recordSession: false, transcribe: false }), room({ recordSession: true })),
    false,
  );
  // A live meeting with no capture set falls back to the room.
  assert.equal(
    resolveRecordingActive(live, room({ recordSession: true })),
    true,
  );
});

test("mic meter bars span 3..14px and clamp outside 0..1", () => {
  assert.deepEqual(micLevelBarHeights(0), [3, 3, 3, 3, 3]);
  assert.deepEqual(micLevelBarHeights(1), [9, 11, 14, 12, 10]);
  assert.deepEqual(micLevelBarHeights(2), micLevelBarHeights(1));
  assert.deepEqual(micLevelBarHeights(-0.5), micLevelBarHeights(0));
  const half = micLevelBarHeights(0.5);
  assert.equal(half.length, 5);
  assert.ok(half.every((height, i) => height >= 3 && height <= micLevelBarHeights(1)[i]!));
});

test("preview name chip marks the local user, or falls back to a bare You", () => {
  assert.equal(formatLocalName("Mateus"), "Mateus (you)");
  assert.equal(formatLocalName("  Ana  "), "Ana (you)");
  assert.equal(formatLocalName(null), "You");
  assert.equal(formatLocalName(undefined), "You");
  assert.equal(formatLocalName(""), "You");
  assert.equal(formatLocalName("   "), "You");
});

test("in-call summary names the people in the call", () => {
  assert.equal(formatInCallSummary([]), "");
  assert.equal(formatInCallSummary(["Ana"]), "Ana is in the call");
  assert.equal(formatInCallSummary(["Ana", "Bruno"]), "Ana and Bruno are in the call");
  assert.equal(
    formatInCallSummary(["Ana", "Bruno", "Carla"]),
    "Ana, Bruno and Carla are in the call",
  );
  assert.equal(
    formatInCallSummary(["Ana", "Bruno", "Carla", "David"]),
    "Ana, Bruno and 2 more are in the call",
  );
});

test("lobby view carries the preview name and the capture state", () => {
  const live = meeting({ id: "meeting-1" as MeetingView["id"], recordSession: true });
  const view = buildLobbyView(lobbyInput({ isHost: true, live, displayName: "Mateus" }));
  assert.equal(view.previewName, "Mateus (you)");
  assert.equal(view.recordingActive, true);
  assert.equal(view.transcribing, false);

  const loading = buildLobbyView(lobbyInput({ isRoomPending: true }));
  assert.equal(loading.previewName, "You");
  assert.equal(loading.recordingActive, false);
  assert.equal(loading.transcribing, false);
});
