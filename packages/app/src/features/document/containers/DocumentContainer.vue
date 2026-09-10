<script setup lang="ts">
import type { ArtifactId, PropertyDefinition, RecordingView, SpaceId } from "@denser/contracts";
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import type { MentionCandidate } from "@/modules/rich-text";
import { toast } from "@denser/design-system";
import { documentMentionItems } from "../fixtures";
import { createDocumentDraftState, useDocumentSync } from "../composables/useDocumentSync";
import { toDocumentEditorView, type DocumentPropertiesView } from "../types";
import { toDocumentPropertiesView } from "../lib/document-properties-view";
import DocumentEditor from "../presentationals/DocumentEditor.vue";
import DocumentHeaderContainer from "./DocumentHeaderContainer.vue";
import DocumentPropertiesPanel from "../presentationals/DocumentPropertiesPanel.vue";
import DocumentSurface from "../presentationals/DocumentSurface.vue";
import DocumentRecordingCaptureHost from "./DocumentRecordingCaptureHost.vue";

const route = useRoute();
const artifactId = computed(() => route.params.documentId as ArtifactId);

const { draft, dirty } = createDocumentDraftState();
const sync = useDocumentSync(artifactId);

const {
  surfaceView,
  canonical,
  spaceMembers,
  relationSpaces,
  exploreRelationSpace,
  relationDocumentsBySpaceId,
  loadRelationDocuments,
  currentSpaceId,
  currentDocumentId,
  bindDraft,
  reload,
  addDocumentTypeProperty,
  deleteDocumentTypeProperty,
  renameDocumentTypeProperty,
  duplicateDocumentTypeProperty,
  editDocumentTypeProperty,
  addDocumentTypeOptionAndSetValue,
} = sync;

bindDraft(draft, dirty);

const mentionItems = ref<MentionCandidate[]>([]);
const editorRef = ref<InstanceType<typeof DocumentEditor> | null>(null);
const captureOpen = ref(false);

const uploadSpaceId = computed(
  (): SpaceId | undefined =>
    currentSpaceId.value ?? canonical.value?.rootSpaceId ?? undefined,
);

const canInsertRecording = computed(
  () =>
    surfaceView.value.canEdit &&
    currentDocumentId.value != null &&
    uploadSpaceId.value != null,
);

const editorView = computed(() => ({
  ...toDocumentEditorView(surfaceView.value),
  mentionItems: mentionItems.value,
}));

const propertiesView = computed((): DocumentPropertiesView =>
  toDocumentPropertiesView({
    schema: surfaceView.value.propertiesSchema ?? [],
    values: draft.value.properties ?? {},
    canManage: surfaceView.value.canManage ?? false,
    editable: surfaceView.value.canEdit,
    members: spaceMembers.value,
    currentSpaceId: currentSpaceId.value,
    currentDocumentId: currentDocumentId.value,
    relationSpaces: relationSpaces.value,
    relationDocumentsBySpaceId: relationDocumentsBySpaceId.value,
  }),
);

function onMentionSearch(query: string) {
  mentionItems.value = documentMentionItems(query);
}

function setDraftProperty(key: string, value: unknown) {
  if (!draft.value.properties) {
    draft.value.properties = {};
  }
  draft.value.properties[key] = value;
}

async function uploadImage(file: File) {
  return URL.createObjectURL(file);
}

async function onCreateOptionAndSelect(property: PropertyDefinition, name: string) {
  await addDocumentTypeOptionAndSetValue(
    property,
    name,
    draft.value.properties?.[property.key],
    setDraftProperty,
  );
}

function onInsertRecording() {
  if (!canInsertRecording.value) {
    toast("Save this document in a space before inserting a recording");
    return;
  }
  captureOpen.value = true;
}

function onRecordingCreated(recording: RecordingView) {
  editorRef.value?.insertRecordingEmbed({
    recordingId: recording.id,
    src: recording.url,
    title: recording.title,
  });
}
</script>

<template>
  <DocumentSurface>
    <template #header>
      <DocumentHeaderContainer :header="surfaceView.header" />
    </template>

    <DocumentEditor
      ref="editorRef"
      v-model="draft"
      :view="editorView"
      :upload-image="uploadImage"
      :allow-recording-insert="canInsertRecording"
      @retry="reload"
      @mention-search="onMentionSearch"
      @insert-recording="onInsertRecording"
    >
      <template #properties>
        <DocumentPropertiesPanel
          :view="propertiesView"
          @update-value="setDraftProperty"
          @add-property="addDocumentTypeProperty"
          @delete-property="deleteDocumentTypeProperty"
          @rename-property="renameDocumentTypeProperty"
          @duplicate-property="duplicateDocumentTypeProperty"
          @edit-property="editDocumentTypeProperty"
          @create-option-and-select="onCreateOptionAndSelect"
          @load-relation-documents="loadRelationDocuments"
          @explore-relation-space="exploreRelationSpace"
        />
      </template>
    </DocumentEditor>

    <DocumentRecordingCaptureHost
      v-if="captureOpen && currentDocumentId && uploadSpaceId"
      :document-id="currentDocumentId"
      :upload-space-id="uploadSpaceId"
      @close="captureOpen = false"
      @created="onRecordingCreated"
    />
  </DocumentSurface>
</template>
