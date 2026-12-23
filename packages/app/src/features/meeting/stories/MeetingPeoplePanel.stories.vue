<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import type { MeetingInCallPeopleView } from "../incall-types";
import MeetingPeoplePanel from "../presentationals/MeetingPeoplePanel.vue";

const { Story } = defineMeta({
  title: "features/meeting/MeetingPeoplePanel",
  component: MeetingPeoplePanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const withWaiting: MeetingInCallPeopleView = {
  attendees: [
    { id: "1", name: "Alice", admitted: true, waiting: false },
    { id: "2", name: "Bob", admitted: true, waiting: false },
    { id: "3", name: "David", admitted: false, waiting: true },
  ],
  canManageAttendees: true,
};

const guestView: MeetingInCallPeopleView = {
  ...withWaiting,
  canManageAttendees: false,
};
</script>

<template>
  <Story as-child name="HostWithWaiting">
    <div class="bg-zinc-950 p-4">
      <MeetingPeoplePanel :view="withWaiting" />
    </div>
  </Story>
  <Story as-child name="GuestView">
    <div class="bg-zinc-950 p-4">
      <MeetingPeoplePanel :view="guestView" />
    </div>
  </Story>
</template>
