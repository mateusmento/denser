<script setup lang="ts">
import { Avatar, AvatarFallback, Button } from "@denser/design-system";
import { XIcon } from "@lucide/vue";
import { computed } from "vue";
import type { MeetingInCallPeopleView } from "../incall-types";
import { participantGradient } from "../lib/tile-gradient.js";

const props = defineProps<{
  view: MeetingInCallPeopleView;
}>();

const emit = defineEmits<{
  admit: [attendeeId: string];
  close: [];
}>();

const waiting = computed(() => props.view.attendees.filter((attendee) => attendee.waiting));
const present = computed(() => props.view.attendees.filter((attendee) => attendee.admitted));
</script>

<template>
  <aside
    class="flex w-72 shrink-0 flex-col gap-4 overflow-y-auto rounded-2xl bg-white/[0.06] p-4"
    data-slot="meeting-people-panel"
  >
    <header class="flex items-center justify-between">
      <h2 class="text-sm font-semibold text-white">People · {{ view.attendees.length }}</h2>
      <Button
        variant="ghost"
        size="icon"
        class="size-7 rounded-full text-white/70 hover:bg-white/10 hover:text-white"
        aria-label="Close people panel"
        @click="emit('close')"
      >
        <XIcon class="size-4" aria-hidden="true" />
      </Button>
    </header>

    <div v-if="waiting.length" class="space-y-2">
      <p class="text-xs font-medium tracking-wide text-amber-300 uppercase">Waiting to join</p>
      <ul class="space-y-2.5">
        <li
          v-for="attendee in waiting"
          :key="attendee.id"
          class="flex items-center gap-2.5"
        >
          <Avatar class="size-8">
            <AvatarFallback
              :style="{ background: participantGradient(attendee.name) }"
              class="text-xs text-white"
            >
              {{ attendee.name.slice(0, 1).toUpperCase() }}
            </AvatarFallback>
          </Avatar>
          <span class="min-w-0 flex-1 truncate text-sm text-white">{{ attendee.name }}</span>
          <Button
            v-if="view.canManageAttendees"
            size="sm"
            class="rounded-full"
            :disabled="view.actingAttendeeId === attendee.id"
            @click="emit('admit', attendee.id)"
          >
            Admit
          </Button>
        </li>
      </ul>
    </div>

    <div class="space-y-2">
      <p class="text-xs font-medium tracking-wide text-white/50 uppercase">In the call</p>
      <ul class="space-y-2.5">
        <li
          v-for="attendee in present"
          :key="attendee.id"
          class="flex items-center gap-2.5"
        >
          <Avatar class="size-8">
            <AvatarFallback
              :style="{ background: participantGradient(attendee.name) }"
              class="text-xs text-white"
            >
              {{ attendee.name.slice(0, 1).toUpperCase() }}
            </AvatarFallback>
          </Avatar>
          <span class="min-w-0 flex-1 truncate text-sm text-white">{{ attendee.name }}</span>
        </li>
        <li v-if="present.length === 0" class="text-sm text-white/50">Nobody here yet.</li>
      </ul>
    </div>
  </aside>
</template>
