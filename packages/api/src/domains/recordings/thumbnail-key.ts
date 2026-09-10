/**
 * Sibling object key for the auto-generated JPEG thumb of a Recording media blob.
 * Keeps thumbs colocated with the video for orphan-sweep visibility.
 */
export function recordingThumbnailStorageKey(videoStorageKey: string): string {
  return `${videoStorageKey}.thumb.jpg`;
}
