import type { ArtifactId, SpaceId } from "@denser/contracts";

export type HostArtifactForRecording = {
  id: ArtifactId;
  title: string;
  spaceId: SpaceId | null;
  rootSpaceId: SpaceId | null;
};

/**
 * Filing columns for a Recording nested under a host artifact (meeting room).
 * `locationKind=artifact` requires `space_id IS NULL` (see artifact_location_invariant).
 */
export function recordingLocationOnHostArtifact(host: HostArtifactForRecording): {
  title: string;
  spaceId: null;
  rootSpaceId: SpaceId | null;
  locationKind: "artifact";
  locationId: ArtifactId;
} {
  return {
    title: host.title.trim() ? `${host.title.trim()} recording` : "Meeting recording",
    spaceId: null,
    rootSpaceId: host.rootSpaceId ?? host.spaceId,
    locationKind: "artifact",
    locationId: host.id,
  };
}
