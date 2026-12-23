<script setup lang="ts">
import { ScrollArea, Tabs, TabsContent, TabsList, TabsTrigger } from "@denser/design-system";
import { ref } from "vue";

const props = defineProps<{
  roomTitle: string;
}>();

const tab = ref("room");
</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col" data-slot="meeting-room-surface">
    <Tabs
      v-model="tab"
      class="flex h-full min-h-0 flex-1 flex-col"
      data-slot="meeting-room-shell"
    >
      <div class="flex items-center gap-3 px-6 pt-5">
        <h1 class="min-w-0 truncate text-xl font-semibold tracking-tight">{{ roomTitle }}</h1>
        <TabsList class="ml-auto">
          <TabsTrigger value="room">Room</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="room" class="mt-0 min-h-0 flex-1">
        <ScrollArea class="h-full">
          <div class="px-6 pt-5 pb-10">
            <slot name="room" />
          </div>
        </ScrollArea>
      </TabsContent>

      <TabsContent value="history" class="mt-0 min-h-0 flex-1">
        <ScrollArea class="h-full">
          <div class="mx-auto w-full max-w-3xl px-6 pt-5 pb-10">
            <slot name="history" />
          </div>
        </ScrollArea>
      </TabsContent>
    </Tabs>
  </div>
</template>
