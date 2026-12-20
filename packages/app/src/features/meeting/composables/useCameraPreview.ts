import { onBeforeUnmount, ref, watch, type Ref } from "vue";

/** Local camera preview for the pre-join lobby. Owns the track; stops it when disabled or unmounted. */
export function useCameraPreview(enabled: Ref<boolean>) {
  const stream = ref<MediaStream | null>(null);
  const unavailable = ref(false);

  async function start() {
    if (stream.value) return;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      unavailable.value = true;
      return;
    }
    try {
      stream.value = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      unavailable.value = false;
    } catch {
      unavailable.value = true;
    }
  }

  function stop() {
    stream.value?.getTracks().forEach((track) => track.stop());
    stream.value = null;
  }

  watch(enabled, (on) => (on ? void start() : stop()), { immediate: true });
  onBeforeUnmount(stop);

  return { stream, unavailable };
}
