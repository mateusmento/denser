/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LIVE_CAPTIONS_UX?: string;
}

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<object, object, unknown>;
  export default component;
}
