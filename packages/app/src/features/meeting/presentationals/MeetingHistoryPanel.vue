<script setup lang="ts">
import { Badge, Button, Skeleton } from "@denser/design-system";
import type { MeetingHistoryPanelView, MeetingHistoryRowView } from "../history-types";

defineProps<{
  view: MeetingHistoryPanelView;
}>();

const emit = defineEmits<{
  retry: [];
  openMeeting: [meetingId: string];
  openRecording: [recordingArtifactId: string];
  openNotes: [notesArtifactId: string];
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
  parts.push(row.recordingArtifactId ? "Recording" : "No recording");
  if (row.transcriptionStatus === "ready") parts.push("Transcript ready");
  else if (row.transcriptionStatus === "pending") parts.push("Transcribing…");
  else if (row.transcriptionStatus === "failed") parts.push("Transcript failed");
  else parts.push("No transcript");
  if (row.notesStatus === "ready" || row.notesArtifactId) parts.push("Notes");
  else if (row.notesStatus === "pending") parts.push("Notes pending…");
  else if (row.notesStatus === "failed") parts.push("Notes failed");
  else parts.push("No notes");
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

    <ul v-else class="divide-y" data-slot="meeting-history-list">
      <li v-for="meeting in view.meetings" :key="meeting.id">
        <div class="flex flex-col gap-2 px-3 py-2.5 text-sm">
          <button
            type="button"
            class="flex w-full flex-col gap-1 rounded-lg px-2 py-1 text-left transition-colors hover:bg-muted/60"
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
          <div class="flex flex-wrap gap-2">
            <Button
              v-if="meeting.recordingArtifactId"
              size="sm"
              variant="outline"
              @click="emit('openRecording', meeting.recordingArtifactId)"
            >
              Open recording
            </Button>
            <Button
              v-if="meeting.notesArtifactId"
              size="sm"
              variant="outline"
              @click="emit('openNotes', meeting.notesArtifactId)"
            >
              Open notes
            </Button>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>
