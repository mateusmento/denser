<script setup lang="ts">
defineProps<{
  on: boolean;
}>();
</script>

<template>
  <span
    class="inline-flex h-[15px] w-[26px] shrink-0 items-center rounded-full transition-colors"
    :class="on ? 'bg-primary' : 'bg-input'"
    aria-hidden="true"
  >
    <span
      class="size-[11px] rounded-full bg-white shadow transition-transform"
      :class="on ? 'translate-x-[13px]' : 'translate-x-[2px]'"
    />
  </span>
</template>
