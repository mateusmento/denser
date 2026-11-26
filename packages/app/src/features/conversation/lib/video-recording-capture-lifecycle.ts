/**
 * Guards for VideoRecording setup dialog ↔ host unmount.
 * While upload/create runs after stop, phase is already "idle"; without `saving`,
 * auto-close would unmount the host before `created` / save completes.
 */

export function shouldAutoCloseDialogOnIdle(input: {
  phase: string;
  previousPhase: string | null | undefined;
  open: boolean;
  saving: boolean;
}): boolean {
  return (
    input.phase === "idle" &&
    input.previousPhase != null &&
    input.previousPhase !== "idle" &&
    input.open &&
    !input.saving
  );
}

/** When dialog `open` flips false, whether the host should tear down (emit close / cancel). */
export function shouldTeardownOnDialogClose(input: {
  phase: string;
  saving: boolean;
}): boolean {
  if (input.saving) return false;
  if (input.phase === "recording" || input.phase === "finalizing") return false;
  return true;
}
