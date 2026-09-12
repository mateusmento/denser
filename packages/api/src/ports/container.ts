import type {
  AttachmentReferences,
  BlobStore,
  ClaimDueJobs,
  EnqueueNotesJob,
  EnqueueTranscriptionJob,
  NotesProvider,
  PresenceStore,
  TranscriptionProvider,
  TypingStore,
} from "@denser/contracts";
import type { LiveKitMeetingMedia } from "./livekit-meeting-media.js";
import type { MeetingEgress } from "./meeting-egress.js";

type PortMap = {
  blobStore: BlobStore;
  attachmentReferences: AttachmentReferences;
  claimDueJobs: ClaimDueJobs;
  enqueueTranscriptionJob: EnqueueTranscriptionJob;
  enqueueNotesJob: EnqueueNotesJob;
  transcriptionProvider: TranscriptionProvider;
  notesProvider: NotesProvider;
  typingStore: TypingStore;
  presenceStore: PresenceStore;
  liveKitMeetingMedia: LiveKitMeetingMedia;
  meetingEgress: MeetingEgress;
};

const ports: Partial<PortMap> = {};

export function registerPort<K extends keyof PortMap>(key: K, implementation: PortMap[K]): void {
  ports[key] = implementation;
}

export function getPort<K extends keyof PortMap>(key: K): PortMap[K] {
  const implementation = ports[key];
  if (!implementation) {
    throw new Error(`Port ${key} is not registered`);
  }
  return implementation;
}

export function hasPort<K extends keyof PortMap>(key: K): boolean {
  return ports[key] != null;
}

export type { PortMap };
