<script setup lang="ts">
import { Badge, Button, Skeleton } from "@denser/design-system";
import type { MeetingHistoryPanelView, MeetingHistoryRowView } from "../history-types";

defineProps<{
  view: MeetingHistoryPanelView;
}>();

const emit = defineEmits<{
  retry: [];
  openMeeting: [meetingId: string];
}>();

function statusVariant(
  status: MeetingHistoryRowView["status"],
): "default" | "secondary" | "outline" | "destructive" {
  if (status === "live") return "default";
  if (status === "cancelled") return "destructive";
  if (status === "ended") return "secondary";
  return "outline";
}

function intelligenceLabel(row: MeetingHistoryRowView): string {
  const parts: string[] = [];
  parts.push(row.hasRecording ? "Recording" : "No recording");
  parts.push(row.hasTranscription ? "Transcript" : "No transcript");
  parts.push(row.hasNotes ? "Notes" : "No notes");
  return parts.join(" · ");
}
</script>

<template>
  <section
    class="flex min-h-0 flex-col gap-3"
    data-slot="meeting-history-panel"
  >
    <header class="flex items-baseline justify-between gap-2">
      <h2 class="text-sm font-medium">Meeting history</h2>
      <p class="truncate text-xs text-muted-foreground">{{ view.roomTitle }}</p>
    </header>

    <div v-if="view.state === 'loading'" class="space-y-2" data-slot="meeting-history-loading">
      <Skeleton class="h-10 w-full" />
      <Skeleton class="h-10 w-full" />
    </div>

    <div v-else-if="view.state === 'error'" class="space-y-2">
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Couldn’t load meetings." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')">Retry</Button>
    </div>

    <p
      v-else-if="view.state === 'empty'"
      class="text-sm text-muted-foreground"
      data-slot="meeting-history-empty"
    >
      No meetings yet. Start one from the lobby.
    </p>

    <ul v-else class="divide-y rounded-lg border" data-slot="meeting-history-list">
      <li v-for="meeting in view.meetings" :key="meeting.id">
        <button
          type="button"
          class="flex w-full flex-col gap-1 px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted/60"
          @click="emit('openMeeting', meeting.id)"
        >
          <div class="flex items-center gap-2">
            <Badge :variant="statusVariant(meeting.status)">{{ meeting.status }}</Badge>
            <span class="text-muted-foreground tabular-nums">
              {{ meeting.startedAtLabel ?? "—" }}
              <template v-if="meeting.endedAtLabel"> → {{ meeting.endedAtLabel }}</template>
            </span>
          </div>
          <p class="text-xs text-muted-foreground">{{ intelligenceLabel(meeting) }}</p>
        </button>
      </li>
    </ul>
  </section>
</template>
