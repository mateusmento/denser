<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { action } from "storybook/actions";
import SpaceSharingPanel from "../presentationals/SpaceSharingPanel.vue";
import type { SpaceSharingView } from "../types";

const { Story } = defineMeta({
  title: "modules/spaces/SpaceSharingPanel",
  component: SpaceSharingPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const unpublished: SpaceSharingView = {
  publicFacing: false,
  publicShareToken: null,
  canManage: true,
  isBusy: false,
};

const published: SpaceSharingView = {
  publicFacing: true,
  publicShareToken: "abcdefghijklmnopqrstuvwxyz0123456789",
  canManage: true,
  isBusy: false,
};

const readOnly: SpaceSharingView = {
  publicFacing: false,
  publicShareToken: null,
  canManage: false,
  isBusy: false,
};
</script>

<template>
  <Story as-child name="Unpublished">
    <div class="w-[28rem]">
      <SpaceSharingPanel
        :view="unpublished"
        @publish="action('publish')()"
        @unpublish="action('unpublish')()"
        @copy-link="action('copyLink')()"
      />
    </div>
  </Story>

  <Story as-child name="Published">
    <div class="w-[28rem]">
      <SpaceSharingPanel
        :view="published"
        @publish="action('publish')()"
        @unpublish="action('unpublish')()"
        @copy-link="action('copyLink')()"
      />
    </div>
  </Story>

  <Story as-child name="ReadOnly">
    <div class="w-[28rem]">
      <SpaceSharingPanel :view="readOnly" />
    </div>
  </Story>
</template>
