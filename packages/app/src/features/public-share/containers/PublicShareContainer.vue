<script setup lang="ts">
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { usePublicShareSync } from "../composables/usePublicShareSync";
import PublicShareSurface from "../presentationals/PublicShareSurface.vue";

const route = useRoute();
const { isAuthenticated } = useAuthSession();

const token = computed(() => {
  const value = route.params.token;
  return typeof value === "string" ? value : undefined;
});

const { view, content, reload } = usePublicShareSync(token);

const signInHref = computed(() => {
  if (isAuthenticated.value) return undefined;
  const redirect = route.fullPath;
  return `/sign-in?redirect=${encodeURIComponent(redirect)}`;
});
</script>

<template>
  <PublicShareSurface
    :view="view"
    :content="content"
    :sign-in-href="signInHref"
    @retry="reload"
  />
</template>
