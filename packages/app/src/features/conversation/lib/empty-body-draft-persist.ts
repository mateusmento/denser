import type { MessageDraftDto } from "@denser/contracts";

export type DraftPersistAction = "delete" | "upsert" | "noop";

/**
 * Empty composer body used to always delete the server draft. That drops
 * attachment-only drafts (recording-refs staged with no text yet).
 */
export function decideDraftPersistAction(input: {
  bodyEmpty: boolean;
  draftId: string | null;
  draftAttachmentsCount: number;
}): DraftPersistAction {
  if (!input.bodyEmpty) return "upsert";
  if (!input.draftId) return "noop";
  if (input.draftAttachmentsCount > 0) return "upsert";
  return "delete";
}

export function draftAttachmentCount(draft: MessageDraftDto | null | undefined): number {
  return draft?.attachments?.length ?? 0;
}
