import { createRouter, createWebHistory } from "vue-router";
import { apiClient } from "@/lib/api";
import AppLayout from "@/views/AppLayout.vue";
import ConversationView from "@/views/ConversationView.vue";
import DocumentView from "@/views/DocumentView.vue";
import HomeView from "@/views/HomeView.vue";
import PublicShareView from "@/views/PublicShareView.vue";
import RecordingView from "@/views/RecordingView.vue";
import MeetingRoomView from "@/views/MeetingRoomView.vue";
import SignInView from "@/views/SignInView.vue";
import SpaceView from "@/views/SpaceView.vue";
import WorkspaceOutboxView from "@/views/WorkspaceOutboxView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/sign-in", name: "sign-in", component: SignInView },
    {
      path: "/share/:token",
      name: "public-share",
      component: PublicShareView,
      props: true,
    },
    {
      path: "/",
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        { path: "", name: "home", component: HomeView },
        {
          path: "documents/:documentId",
          name: "document",
          component: DocumentView,
          props: true,
        },
        {
          path: "spaces/:spaceId",
          name: "space",
          component: SpaceView,
          props: true,
        },
        {
          path: "conversations/:conversationId",
          name: "conversation",
          component: ConversationView,
          props: true,
        },
        {
          path: "recordings/:recordingId",
          name: "recording",
          component: RecordingView,
          props: true,
        },
        {
          path: "meeting-rooms/:meetingRoomId",
          name: "meeting_room",
          component: MeetingRoomView,
          props: true,
        },
        { path: "outbox", name: "workspace-outbox", component: WorkspaceOutboxView },
        {
          path: "drafts",
          redirect: (to) => ({
            name: "workspace-outbox",
            query: { ...to.query, tab: "drafts" },
          }),
        },
        {
          path: "scheduled",
          redirect: (to) => ({
            name: "workspace-outbox",
            query: { ...to.query, tab: "scheduled" },
          }),
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth !== true) return true;

  try {
    const session = await apiClient.session();
    if (session.user?.id) return true;
  } catch {
    // fall through to sign-in
  }

  return {
    name: "sign-in",
    query: to.fullPath !== "/" ? { redirect: to.fullPath } : undefined,
  };
});

router.beforeEach(async (to) => {
  if (to.name !== "sign-in") return true;
  try {
    const session = await apiClient.session();
    if (session.user?.id) {
      const redirect = typeof to.query.redirect === "string" ? to.query.redirect : "/";
      return redirect;
    }
  } catch {
    return true;
  }
  return true;
});
