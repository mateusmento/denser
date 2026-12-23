import { onBeforeUnmount, ref, watch } from "vue";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";

/**
 * Live mic level (0..1) from a preview stream's audio track, for the lobby
 * name-chip meter. Silent when there is no stream, the mic is off, or the
 * browser has no AudioContext.
 */
export function useMicLevel(
  stream: ReadonlyRefOrGetter<MediaStream | null>,
  micOn: ReadonlyRefOrGetter<boolean>,
) {
  const level = ref(0);
  const streamRef = toReadonlyRef(stream);
  const micOnRef = toReadonlyRef(micOn);
  let context: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let source: MediaStreamAudioSourceNode | null = null;
  let raf = 0;

  function stop() {
    if (typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(raf);
    raf = 0;
    source?.disconnect();
    source = null;
    analyser = null;
    if (context) {
      void context.close().catch(() => undefined);
      context = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pointerdown", resumeOnGesture);
      window.removeEventListener("keydown", resumeOnGesture);
    }
    level.value = 0;
  }

  function tick() {
    if (!analyser) return;
    const data = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (const value of data) {
      const centered = (value - 128) / 128;
      sum += centered * centered;
    }
    const rms = Math.sqrt(sum / data.length);
    level.value = Math.max(rms * 2.2, level.value * 0.82);
    raf = requestAnimationFrame(tick);
  }

  function resumeOnGesture() {
    if (context?.state === "suspended") void context.resume().catch(() => undefined);
  }

  function start() {
    const mediaStream = streamRef.value;
    if (!mediaStream || !micOnRef.value) return;
    if (typeof window === "undefined" || typeof AudioContext === "undefined") return;
    if (!mediaStream.getAudioTracks()[0]) return;
    context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 256;
    source = context.createMediaStreamSource(mediaStream);
    source.connect(analyser);
    if (context.state === "suspended") {
      window.addEventListener("pointerdown", resumeOnGesture, { once: true });
      window.addEventListener("keydown", resumeOnGesture, { once: true });
    }
    raf = requestAnimationFrame(tick);
  }

  watch([streamRef, micOnRef], () => {
    stop();
    start();
  }, { immediate: true });

  onBeforeUnmount(stop);

  return { level };
}
