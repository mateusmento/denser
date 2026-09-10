<script setup lang="ts">
import { Button, Label, Skeleton, Switch } from "@denser/design-system";
import type { SpaceSharingView } from "../types";

defineProps<{
  view?: SpaceSharingView;
  loading?: boolean;
}>();

const emit = defineEmits<{
  publish: [];
  unpublish: [];
  copyLink: [];
}>();

function onToggle(checked: boolean) {
  if (checked) emit("publish");
  else emit("unpublish");
}
</script>

<template>
  <section class="space-y-6" data-slot="space-sharing">
    <template v-if="loading || !view">
      <Skeleton class="h-5 w-24" />
      <Skeleton class="h-4 w-full max-w-sm" />
      <Skeleton class="h-9 w-full max-w-md" />
    </template>

    <template v-else>
      <div class="space-y-1">
        <h2 class="text-sm font-medium">Public link</h2>
        <p class="text-xs text-muted-foreground">
          Share this space with people outside the workspace. Nested spaces under a published
          space are also reachable; artifacts stay member-only until each one is published.
        </p>
      </div>

      <div class="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-3">
        <div class="min-w-0 space-y-0.5">
          <Label for="space-public-facing" class="text-sm font-medium">Publish space</Label>
          <p class="text-xs text-muted-foreground">
            {{
              view.publicFacing
                ? "Anyone with the link can open this space."
                : "Only members can open this space."
            }}
          </p>
        </div>
        <Switch
          id="space-public-facing"
          :checked="view.publicFacing"
          :disabled="!view.canManage || view.isBusy"
          @update:checked="onToggle"
        />
      </div>

      <div v-if="view.publicFacing" class="space-y-2">
        <Button
          size="sm"
          variant="outline"
          :disabled="view.isBusy || !view.publicShareToken"
          @click="emit('copyLink')"
        >
          Copy public link
        </Button>
      </div>

      <p v-if="!view.canManage" class="text-xs text-muted-foreground">
        Only space managers can change public sharing.
      </p>
    </template>
  </section>
</template>
