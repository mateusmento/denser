/** Visual treatment for attachment tiles (Files grid + timeline). */
export type AttachmentPreviewKind = "image" | "video" | "audio" | "file";

export function attachmentPreviewKind(mimeType: string): AttachmentPreviewKind {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  return "file";
}
