<script setup lang="ts">
import { Button } from "@denser/design-system";
import {
  LayoutGridIcon,
  MicIcon,
  MicOffIcon,
  MonitorIcon,
  MonitorOffIcon,
  PhoneOffIcon,
  PictureInPicture2Icon,
  VideoIcon,
  VideoOffIcon,
} from "@lucide/vue";
import type { MeetingInCallLayoutMode, MeetingInCallPanelView } from "../incall-types";

defineProps<{
  view: Pick<
    MeetingInCallPanelView,
    "cameraOn" | "micOn" | "screenSharing" | "layoutMode" | "canEnd" | "acting"
  >;
}>();

const emit = defineEmits<{
  toggleCamera: [];
  toggleMic: [];
  toggleScreenShare: [];
  setLayout: [mode: MeetingInCallLayoutMode];
  leave: [];
  end: [];
}>();
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-black/60 px-2 py-1.5 shadow-xl backdrop-blur-md"
    data-slot="meeting-in-call-controls"
  >
    <Button
      type="button"
      size="icon"
      :variant="view.micOn ? 'ghost' : 'destructive'"
      class="rounded-full text-white hover:bg-white/15 hover:text-white"
      :aria-pressed="view.micOn"
      :aria-label="view.micOn ? 'Mute microphone' : 'Unmute microphone'"
      :disabled="view.acting"
      @click="emit('toggleMic')"
    >
      <component :is="view.micOn ? MicIcon : MicOffIcon" class="size-4" aria-hidden="true" />
    </Button>
    <Button
      type="button"
      size="icon"
      :variant="view.cameraOn ? 'ghost' : 'destructive'"
      class="rounded-full text-white hover:bg-white/15 hover:text-white"
      :aria-pressed="view.cameraOn"
      :aria-label="view.cameraOn ? 'Turn camera off' : 'Turn camera on'"
      :disabled="view.acting"
      @click="emit('toggleCamera')"
    >
      <component :is="view.cameraOn ? VideoIcon : VideoOffIcon" class="size-4" aria-hidden="true" />
    </Button>
    <Button
      type="button"
      size="icon"
      :variant="view.screenSharing ? 'destructive' : 'ghost'"
      class="rounded-full text-white hover:bg-white/15 hover:text-white"
      :aria-pressed="view.screenSharing"
      :aria-label="view.screenSharing ? 'Stop sharing screen' : 'Share screen'"
      :disabled="view.acting"
      @click="emit('toggleScreenShare')"
    >
      <component
        :is="view.screenSharing ? MonitorOffIcon : MonitorIcon"
        class="size-4"
        aria-hidden="true"
      />
    </Button>
    <Button
      type="button"
      size="icon"
      variant="ghost"
      class="rounded-full text-white hover:bg-white/15 hover:text-white"
      :class="view.layoutMode === 'speaker' && 'bg-white/15'"
      :aria-pressed="view.layoutMode === 'speaker'"
      aria-label="Speaker layout"
      @click="emit('setLayout', 'speaker')"
    >
      <PictureInPicture2Icon class="size-4" aria-hidden="true" />
    </Button>
    <Button
      type="button"
      size="icon"
      variant="ghost"
      class="rounded-full text-white hover:bg-white/15 hover:text-white"
      :class="view.layoutMode === 'grid' && 'bg-white/15'"
      :aria-pressed="view.layoutMode === 'grid'"
      aria-label="Grid layout"
      @click="emit('setLayout', 'grid')"
    >
      <LayoutGridIcon class="size-4" aria-hidden="true" />
    </Button>
    <Button
      type="button"
      size="sm"
      variant="destructive"
      class="rounded-full"
      aria-label="Leave meeting"
      :disabled="view.acting"
      @click="emit('leave')"
    >
      <PhoneOffIcon class="size-4" aria-hidden="true" />
      <span class="ml-1">Leave</span>
    </Button>
    <Button
      v-if="view.canEnd"
      type="button"
      size="sm"
      variant="ghost"
      class="rounded-full text-white hover:bg-white/15 hover:text-white"
      aria-label="End meeting for everyone"
      :disabled="view.acting"
      @click="emit('end')"
    >
      End
    </Button>
  </div>
</template>
