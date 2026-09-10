import type {
  ArtifactKind,
  ArtifactSummary,
  DocumentTypeId,
  DocumentTypeView,
  SpaceIcon,
  SpaceSummary,
} from "@denser/contracts";

export type SpaceGeneralView = {
  title: string;
  icon: SpaceIcon | null;
  visibility?: "public" | "private";
  timezone?: string | null;
  allowedArtifactKinds?: ArtifactKind[] | null;
  allowedDocumentTypeIds?: DocumentTypeId[] | null;
  defaultDocumentTypeId?: DocumentTypeId | null;
  availableDocumentTypes?: DocumentTypeView[];
  canManage: boolean;
  isSaving: boolean;
};

export type SpaceSharingView = {
  publicFacing: boolean;
  publicShareToken: string | null;
  canManage: boolean;
  isBusy: boolean;
};

export type SpaceGallerySpace = Pick<
  SpaceSummary,
  "id" | "title" | "icon" | "parentSpaceId" | "sprintRole"
>;

export type SpaceGallerySpaceAction =
  | "open"
  | "rename"
  | "openSettings"
  | "delete"
  | "pin"
  | "unpin";

export type SpaceGalleryArtifact = Pick<
  ArtifactSummary,
  | "id"
  | "title"
  | "kind"
  | "version"
  | "spaceId"
  | "locationKind"
  | "publicFacing"
  | "publicShareToken"
>;

export type SpaceGalleryArtifactAction =
  | "open"
  | "rename"
  | "duplicate"
  | "delete"
  | "publish"
  | "unpublish"
  | "copyPublicLink";
