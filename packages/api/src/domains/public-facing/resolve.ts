import type { PublicShareResolveResponse, PublicShareToken, UserId } from "@denser/contracts";
import { PublicShareToken as PublicShareTokenSchema } from "@denser/contracts";
import { and, eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { artifact } from "../../db/schema/artifact.js";
import { space } from "../../db/schema/space.js";
import { toArtifactSummary } from "../artifacts/mapper.js";
import * as conversationRepository from "../conversations/repository.js";
import { toConversationView } from "../conversations/mapper.js";
import * as documentRepository from "../documents/repository.js";
import { toDocumentView } from "../documents/mapper.js";
import { toSpaceSummary } from "../spaces/mapper.js";

function redactShareToken<T extends object>(value: T): T {
  return { ...value, publicShareToken: null };
}

/**
 * Resolve an unguessable share token to a read-only public payload.
 * Unpublished / unknown tokens → not_found (no enumeration signal beyond 404).
 */
export async function resolvePublicShareToken(
  rawToken: string,
): Promise<
  { ok: true; payload: PublicShareResolveResponse } | { ok: false; reason: "not_found" | "invalid_token" }
> {
  const parsed = PublicShareTokenSchema.safeParse(rawToken);
  if (!parsed.success) {
    return { ok: false, reason: "invalid_token" };
  }
  const token = parsed.data as PublicShareToken;

  const spaceRow = await db.query.space.findFirst({
    where: and(eq(space.publicShareToken, token), eq(space.publicFacing, true)),
  });
  if (spaceRow) {
    return {
      ok: true,
      payload: {
        kind: "space",
        space: redactShareToken(toSpaceSummary(spaceRow)),
      },
    };
  }

  const artifactRow = await db.query.artifact.findFirst({
    where: and(eq(artifact.publicShareToken, token), eq(artifact.publicFacing, true)),
  });
  if (!artifactRow) {
    return { ok: false, reason: "not_found" };
  }

  if (artifactRow.kind === "document") {
    const documentRow = await documentRepository.findDocumentBody(artifactRow.id);
    if (!documentRow) {
      return { ok: false, reason: "not_found" };
    }
    return {
      ok: true,
      payload: {
        kind: "document",
        document: redactShareToken(toDocumentView(artifactRow, documentRow)),
      },
    };
  }

  if (artifactRow.kind === "conversation") {
    const conversationRow = await conversationRepository.findConversationByArtifactId(artifactRow.id);
    if (!conversationRow) {
      return { ok: false, reason: "not_found" };
    }
    return {
      ok: true,
      payload: {
        kind: "conversation",
        conversation: redactShareToken(toConversationView(artifactRow, conversationRow)),
      },
    };
  }

  if (artifactRow.kind === "recording") {
    const { findRecordingByArtifactId, findTranscriptionById } = await import(
      "../recordings/repository.js"
    );
    const { toPublicRecordingTranscription, toRecordingView } = await import(
      "../recordings/mapper.js"
    );
    const { recordingReactionService } = await import("../reactions/routes.js");
    const { getPort } = await import("../../ports/container.js");
    const recordingRow = await findRecordingByArtifactId(artifactRow.id);
    if (!recordingRow) {
      return { ok: false, reason: "not_found" };
    }
    const transcriptionRow = recordingRow.transcriptionId
      ? await findTranscriptionById(recordingRow.transcriptionId)
      : null;
    const url = await getPort("blobStore").getUrl(recordingRow.storageKey);
    const thumbnailUrl = recordingRow.thumbnailStorageKey
      ? await getPort("blobStore").getUrl(recordingRow.thumbnailStorageKey)
      : null;
    // Anonymous viewer — aggregates without reactedByMe.
    const anonymousViewer = "00000000-0000-4000-8000-000000000000" as UserId;
    const reactions = await recordingReactionService.loadAggregatesForRecording(
      artifactRow.id,
      anonymousViewer,
    );
    const embed = transcriptionRow
      ? toPublicRecordingTranscription(transcriptionRow.status, transcriptionRow.segments)
      : toPublicRecordingTranscription("none", []);
    return {
      ok: true,
      payload: {
        kind: "recording",
        recording: redactShareToken({
          ...toRecordingView(
            artifactRow,
            recordingRow,
            url,
            thumbnailUrl,
            reactions,
            transcriptionRow,
          ),
          transcription: embed,
        }),
      },
    };
  }

  return {
    ok: true,
    payload: {
      kind: "artifact",
      artifact: redactShareToken(toArtifactSummary(artifactRow)),
    },
  };
}
