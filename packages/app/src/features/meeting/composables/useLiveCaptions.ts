import { onBeforeUnmount, ref, watch, type Ref } from "vue";

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionResultEventLike = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isLiveCaptionsUxEnabled(
  env: { VITE_LIVE_CAPTIONS_UX?: string } = import.meta.env,
): boolean {
  const raw = env.VITE_LIVE_CAPTIONS_UX;
  return raw === "1" || raw === "true";
}

/**
 * Browser Web Speech captions for in-call UX only (not Transcription SoT).
 * Runs while `enabled` is true; stops on unmount / disable.
 */
export function useLiveCaptions(enabled: Ref<boolean>) {
  const liveCaptionText = ref<string | null>(null);
  const liveCaptionsEnabled = isLiveCaptionsUxEnabled();
  let recognition: SpeechRecognitionLike | null = null;
  let wantRunning = false;

  function stop() {
    wantRunning = false;
    const current = recognition;
    recognition = null;
    if (!current) return;
    current.onresult = null;
    current.onerror = null;
    current.onend = null;
    try {
      current.stop();
    } catch {
      // ignore
    }
  }

  function start() {
    if (!liveCaptionsEnabled || recognition) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      liveCaptionText.value = "Live captions need Chrome or Edge (Web Speech).";
      return;
    }
    wantRunning = true;
    const next = new Ctor();
    next.continuous = true;
    next.interimResults = true;
    next.lang = "en-US";
    next.onresult = (event) => {
      let interim = "";
      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (!result) continue;
        const piece = result[0]?.transcript?.trim() ?? "";
        if (!piece) continue;
        if (result.isFinal) finalText = `${finalText} ${piece}`.trim();
        else interim = `${interim} ${piece}`.trim();
      }
      const shown = (finalText || interim).trim();
      if (shown) liveCaptionText.value = shown;
    };
    next.onerror = () => {
      // Auto-restart handled in onend when still wanted.
    };
    next.onend = () => {
      recognition = null;
      if (wantRunning && enabled.value) {
        start();
      }
    };
    recognition = next;
    try {
      next.start();
    } catch {
      recognition = null;
    }
  }

  watch(
    enabled,
    (on) => {
      if (!liveCaptionsEnabled) return;
      if (on) start();
      else {
        stop();
        liveCaptionText.value = null;
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    stop();
  });

  return {
    liveCaptionsEnabled,
    liveCaptionText,
  };
}
