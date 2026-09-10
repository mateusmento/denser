<script setup lang="ts">
import { Dialog, DialogContent, DialogTitle } from "@denser/design-system";
import { VideoPlayer } from "@/modules/media";

defineProps<{
  src: string;
  label: string;
}>();

const open = defineModel<boolean>("open", { required: true });
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="gap-0 overflow-hidden p-0 sm:max-w-2xl"
      data-slot="video-attachment-player-dialog"
    >
      <DialogTitle class="sr-only">{{ label }}</DialogTitle>
      <div v-if="open" class="p-3 pt-12 sm:p-4 sm:pt-12">
        <VideoPlayer :src="src" :label="label" />
      </div>
    </DialogContent>
  </Dialog>
</template>
