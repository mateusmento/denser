export type CaptureTogglePatch = {
  recordSession?: boolean;
  transcribe?: boolean;
  generateNotes?: boolean;
};

export type CaptureToggles = {
  recordSession: boolean;
  transcribe: boolean;
  generateNotes: boolean;
};

/**
 * Apply capture toggle implications:
 * - generateNotes ⇒ transcribe
 * - turning off transcribe clears generateNotes
 * - recordSession stays independent (egress path may still feed ASR later)
 */
export function applyCaptureToggleImplications(
  current: CaptureToggles,
  patch: CaptureTogglePatch,
): CaptureToggles {
  let recordSession = patch.recordSession ?? current.recordSession;
  let transcribe = patch.transcribe ?? current.transcribe;
  let generateNotes = patch.generateNotes ?? current.generateNotes;

  if (patch.generateNotes === true) {
    transcribe = true;
    generateNotes = true;
  }
  if (patch.transcribe === false) {
    generateNotes = false;
    transcribe = false;
  }
  if (patch.generateNotes === false) {
    generateNotes = false;
  }
  if (patch.transcribe === true) {
    transcribe = true;
  }

  return { recordSession, transcribe, generateNotes };
}
