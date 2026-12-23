import type { MeetingJoinCredentials } from "@denser/contracts";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import {
  Room,
  RoomEvent,
  Track,
  type LocalParticipant,
  type RemoteParticipant,
} from "livekit-client";
import { computed, onBeforeUnmount, ref, shallowRef } from "vue";
import type {
  MeetingInCallPanelView,
  MeetingInCallSessionView,
  MeetingInCallTileView,
} from "../incall-types";
import { useLiveCaptions } from "./useLiveCaptions";

export type UseMeetingLiveKitOptions = {
  roomTitle: ReadonlyRefOrGetter<string>;
  canEnd: ReadonlyRefOrGetter<boolean>;
  displayName: ReadonlyRefOrGetter<string>;
  cameraOn?: ReadonlyRefOrGetter<boolean | undefined>;
  micOn?: ReadonlyRefOrGetter<boolean | undefined>;
};

function participantTile(
  participant: LocalParticipant | RemoteParticipant,
  opts: { isLocal: boolean; pinnedId: string | null; speakingIds: ReadonlySet<string> },
): MeetingInCallTileView {
  const cameraPub = participant.getTrackPublication(Track.Source.Camera);
  const screenPub = participant.getTrackPublication(Track.Source.ScreenShare);
  const cameraTrack = cameraPub?.track;
  const screenTrack = screenPub?.track;
  const videoStream =
    screenTrack?.mediaStream ??
    cameraTrack?.mediaStream ??
    null;

  return {
    id: participant.identity,
    name: participant.name || participant.identity,
    isLocal: opts.isLocal,
    cameraOn: cameraPub?.isMuted === false && Boolean(cameraTrack),
    micOn: participant.isMicrophoneEnabled,
    screenSharing: Boolean(screenTrack),
    speaking: opts.speakingIds.has(participant.identity),
    pinned: opts.pinnedId === participant.identity,
    videoStream,
  };
}

/**
 * LiveKit room session for M1 in-call. Presentational view is derived from Room state.
 * Stub credentials (ws://localhost without a server) surface as phase=error after connect fails.
 */
export function useMeetingLiveKitSession(options: UseMeetingLiveKitOptions) {
  const roomTitle = toReadonlyRef(options.roomTitle);
  const canEnd = toReadonlyRef(options.canEnd);
  const cameraOnSource = toReadonlyRef(options.cameraOn ?? ref(true));
  const micOnSource = toReadonlyRef(options.micOn ?? ref(true));
  const cameraOn = computed(() => cameraOnSource.value ?? true);
  const micOn = computed(() => micOnSource.value ?? true);
  const room = shallowRef<Room | null>(null);
  const phase = ref<MeetingInCallPanelView["phase"]>("connecting");
  const errorMessage = ref<string | undefined>();
  const layoutMode = ref<MeetingInCallPanelView["layoutMode"]>("speaker");
  const pinnedId = ref<string | null>(null);
  const speakingIds = ref<Set<string>>(new Set());
  const acting = ref(false);
  const revision = ref(0);

  const captionsActive = computed(() => {
    void revision.value;
    return (
      phase.value === "connected" &&
      Boolean(room.value?.localParticipant?.isMicrophoneEnabled)
    );
  });
  const { liveCaptionsEnabled, liveCaptionText } = useLiveCaptions(captionsActive);

  function bump() {
    revision.value += 1;
  }

  function detachRoom() {
    const current = room.value;
    room.value = null;
    if (!current) return;
    current.removeAllListeners();
    current.disconnect();
  }

  function wireRoom(next: Room) {
    next.on(RoomEvent.ParticipantConnected, bump);
    next.on(RoomEvent.ParticipantDisconnected, bump);
    next.on(RoomEvent.TrackSubscribed, bump);
    next.on(RoomEvent.TrackUnsubscribed, bump);
    next.on(RoomEvent.TrackMuted, bump);
    next.on(RoomEvent.TrackUnmuted, bump);
    next.on(RoomEvent.LocalTrackPublished, bump);
    next.on(RoomEvent.LocalTrackUnpublished, bump);
    next.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
      speakingIds.value = new Set(speakers.map((speaker) => speaker.identity));
      bump();
    });
    next.on(RoomEvent.Disconnected, () => {
      phase.value = "error";
      errorMessage.value = "Disconnected from the meeting.";
      bump();
    });
    next.on(RoomEvent.Reconnecting, () => {
      phase.value = "reconnecting";
    });
    next.on(RoomEvent.Reconnected, () => {
      phase.value = "connected";
      bump();
    });
  }

  async function connect(credentials: MeetingJoinCredentials) {
    acting.value = true;
    phase.value = "connecting";
    errorMessage.value = undefined;
    detachRoom();
    const next = new Room({
      adaptiveStream: true,
      dynacast: true,
    });
    wireRoom(next);
    room.value = next;
    try {
      await next.connect(credentials.url, credentials.token);
      await next.localParticipant.setCameraEnabled(cameraOn.value);
      await next.localParticipant.setMicrophoneEnabled(micOn.value);
      phase.value = "connected";
      bump();
    } catch (error) {
      phase.value = "error";
      errorMessage.value =
        error instanceof Error ? error.message : "Couldn’t connect to LiveKit.";
      detachRoom();
    } finally {
      acting.value = false;
    }
  }

  async function toggleCamera() {
    const local = room.value?.localParticipant;
    if (!local) return;
    acting.value = true;
    try {
      await local.setCameraEnabled(!local.isCameraEnabled);
      bump();
    } finally {
      acting.value = false;
    }
  }

  async function toggleMic() {
    const local = room.value?.localParticipant;
    if (!local) return;
    acting.value = true;
    try {
      await local.setMicrophoneEnabled(!local.isMicrophoneEnabled);
      bump();
    } finally {
      acting.value = false;
    }
  }

  async function toggleScreenShare() {
    const local = room.value?.localParticipant;
    if (!local) return;
    acting.value = true;
    try {
      await local.setScreenShareEnabled(!local.isScreenShareEnabled);
      bump();
    } finally {
      acting.value = false;
    }
  }

  function togglePin(tileId: string) {
    pinnedId.value = pinnedId.value === tileId ? null : tileId;
  }

  function setLayout(mode: MeetingInCallPanelView["layoutMode"]) {
    layoutMode.value = mode;
  }

  async function leave() {
    acting.value = true;
    try {
      detachRoom();
      phase.value = "error";
      errorMessage.value = "You left the meeting.";
    } finally {
      acting.value = false;
    }
  }

  const view = computed((): MeetingInCallSessionView => {
    void revision.value;
    const current = room.value;
    const local = current?.localParticipant;
    const tiles: MeetingInCallTileView[] = [];
    if (local) {
      tiles.push(
        participantTile(local, {
          isLocal: true,
          pinnedId: pinnedId.value,
          speakingIds: speakingIds.value,
        }),
      );
    }
    if (current) {
      for (const remote of current.remoteParticipants.values()) {
        tiles.push(
          participantTile(remote, {
            isLocal: false,
            pinnedId: pinnedId.value,
            speakingIds: speakingIds.value,
          }),
        );
      }
    }

    return {
      phase: phase.value,
      roomTitle: roomTitle.value,
      layoutMode: layoutMode.value,
      tiles,
      cameraOn: local?.isCameraEnabled ?? false,
      micOn: local?.isMicrophoneEnabled ?? false,
      screenSharing: local?.isScreenShareEnabled ?? false,
      canEnd: canEnd.value,
      acting: acting.value,
      errorMessage: errorMessage.value,
      liveCaptionsEnabled,
      liveCaptionText: liveCaptionText.value,
    };
  });

  onBeforeUnmount(() => {
    detachRoom();
  });

  return {
    view,
    connect,
    toggleCamera,
    toggleMic,
    toggleScreenShare,
    togglePin,
    setLayout,
    leave,
    room,
  };
}
