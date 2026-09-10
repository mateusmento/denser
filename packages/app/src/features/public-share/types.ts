import type { PublicShareResolveResponse } from "@denser/contracts";

export type PublicShareSurfaceState = "loading" | "ready" | "error" | "not_found";

export type PublicShareSurfaceView = {
  state: PublicShareSurfaceState;
  errorMessage?: string;
};

export type PublicShareContentView = {
  payload: PublicShareResolveResponse;
};
