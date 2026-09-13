import { createBlobStoreFromEnv, isBlobStoreConfigured } from "../domains/attachments/blob-store.js";
import { createEphemeralStoresFromEnvAsync } from "../domains/ephemeral/ephemeral-store-env.js";
import { registerPort, getPort } from "./container.js";
import { blobStore } from "./blob-store.js";
import { attachmentReferences } from "../domains/attachments/service.js";
import { claimDueJobs } from "./claim-due-jobs.js";
import { enqueueTranscriptionJob } from "./enqueue-transcription-job.js";
import { enqueueNotesJob } from "./enqueue-notes-job.js";
import { createLiveKitMeetingMediaFromEnv } from "./livekit-meeting-media-env.js";
import type { LiveKitMeetingMedia } from "./livekit-meeting-media.js";
import { stubTranscriptionProvider } from "./stub-transcription-provider.js";
import { createHttpTranscriptionProvider } from "./http-transcription-provider.js";
import { stubNotesProvider } from "./stub-notes-provider.js";
import { createHttpNotesProvider } from "./http-notes-provider.js";
import { createMeetingEgressFromEnv } from "./meeting-egress-env.js";

let registered = false;

function createTranscriptionProviderFromEnv() {
  const baseUrl = process.env.MEDIA_INTELLIGENCE_URL?.trim();
  if (baseUrl) {
    return createHttpTranscriptionProvider(baseUrl, {
      resolveAudioUrl: async (storageKey) => {
        try {
          return await getPort("blobStore").getUrl(storageKey);
        } catch {
          return null;
        }
      },
    });
  }
  return stubTranscriptionProvider;
}

function createNotesProviderFromEnv() {
  const baseUrl = process.env.MEDIA_INTELLIGENCE_URL?.trim();
  if (baseUrl) {
    return createHttpNotesProvider(baseUrl);
  }
  return stubNotesProvider;
}

/** Registers default ports behind the messaging seams. */
export async function registerDefaultPorts(): Promise<void> {
  if (registered) return;
  registered = true;
  registerPort("blobStore", isBlobStoreConfigured() ? createBlobStoreFromEnv() : blobStore);
  registerPort("attachmentReferences", attachmentReferences);
  registerPort("claimDueJobs", claimDueJobs);
  registerPort("enqueueTranscriptionJob", enqueueTranscriptionJob);
  registerPort("enqueueNotesJob", enqueueNotesJob);
  registerPort("transcriptionProvider", createTranscriptionProviderFromEnv());
  registerPort("notesProvider", createNotesProviderFromEnv());
  registerPort("liveKitMeetingMedia", createLiveKitMeetingMediaFromEnv());
  registerPort("meetingEgress", createMeetingEgressFromEnv());

  const ephemeral = await createEphemeralStoresFromEnvAsync();
  registerPort("typingStore", ephemeral.typingStore);
  registerPort("presenceStore", ephemeral.presenceStore);
}


export * from "./container.js";
export type {
  BlobStore,
  AttachmentReferences,
  ClaimDueJobs,
  EnqueueNotesJob,
  EnqueueTranscriptionJob,
  NotesProvider,
  TranscriptionProvider,
  TypingStore,
  PresenceStore,
} from "@denser/contracts";
export type { LiveKitMeetingMedia } from "./livekit-meeting-media.js";
export type { MeetingEgress } from "./meeting-egress.js";
