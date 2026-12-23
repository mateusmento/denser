import { onBeforeUnmount, ref, watch, type Ref } from "vue";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";

/** Local camera preview for the pre-join lobby. Owns the track; stops it when disabled or unmounted. */
export function useCameraPreview(
  enabled: Ref<boolean>,
  options?: { micOn?: ReadonlyRefOrGetter<boolean> },
) {
  const stream = ref<MediaStream | null>(null);
  const unavailable = ref(false);
  const micOn = options?.micOn ? toReadonlyRef(options.micOn) : null;

  function syncAudioTrack() {
    const track = stream.value?.getAudioTracks()[0];
    if (track && micOn) track.enabled = micOn.value;
  }

  async function start() {
    if (stream.value) return;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      unavailable.value = true;
      return;
    }
    try {
      stream.value = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: micOn !== null,
      });
      unavailable.value = false;
    } catch {
      if (micOn === null) {
        unavailable.value = true;
        return;
      }
      // A denied mic must never kill the preview: fall back to video-only.
      try {
        stream.value = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        unavailable.value = false;
      } catch {
        unavailable.value = true;
      }
    }
    syncAudioTrack();
  }

  function stop() {
    stream.value?.getTracks().forEach((track) => track.stop());
    stream.value = null;
  }

  watch(enabled, (on) => (on ? void start() : stop()), { immediate: true });
  if (micOn) watch(micOn, syncAudioTrack);
  onBeforeUnmount(stop);

  return { stream, unavailable };
}
