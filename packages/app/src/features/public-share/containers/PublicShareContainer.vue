<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { usePublicShareSync } from "../composables/usePublicShareSync";
import PublicShareSurface from "../presentationals/PublicShareSurface.vue";

const route = useRoute();
const token = computed(() => {
  const value = route.params.token;
  return typeof value === "string" ? value : undefined;
});

const { view, content, reload } = usePublicShareSync(token);
</script>

<template>
  <PublicShareSurface :view="view" :content="content" @retry="reload" />
</template>
