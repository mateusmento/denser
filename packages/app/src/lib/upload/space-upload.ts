import type { ApiClient } from "@denser/api-client";
import type { AttachmentDto, SpaceId } from "@denser/contracts";

const CHUNK_SIZE = 5 * 1024 * 1024;

export type SpaceUploadProgress = {
  loaded: number;
  total: number;
  percent: number;
};

export type SpaceUploadOptions = {
  onProgress?: (progress: SpaceUploadProgress) => void;
  signal?: AbortSignal;
};

export class SpaceUploadAbortError extends Error {
  constructor() {
    super("Upload aborted");
    this.name = "SpaceUploadAbortError";
  }
}

function reportProgress(
  loaded: number,
  total: number,
  onProgress?: SpaceUploadOptions["onProgress"],
) {
  onProgress?.({
    loaded,
    total,
    percent: total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 100,
  });
}

/** Upload a file as an orphan attachment under a space (no draft join). */
export async function uploadSpaceFile(
  client: ApiClient,
  spaceId: SpaceId,
  file: File,
  options: SpaceUploadOptions = {},
): Promise<AttachmentDto> {
  const mimeType = file.type || "application/octet-stream";
  const started = await client.startSpaceUpload(spaceId, {
    filename: file.name,
    mimeType,
    byteSize: file.size,
  });

  const totalParts = Math.max(1, Math.ceil(file.size / CHUNK_SIZE) || 1);
  let loaded = 0;

  try {
    for (let part = 1; part <= totalParts; part++) {
      if (options.signal?.aborted) {
        throw new SpaceUploadAbortError();
      }

      const start = (part - 1) * CHUNK_SIZE;
      const chunk = file.size === 0 ? file.slice(0, 0) : file.slice(start, start + CHUNK_SIZE);
      const buffer = new Uint8Array(await chunk.arrayBuffer());
      await client.uploadSpacePart(spaceId, started.uploadId, part, buffer);
      loaded += buffer.byteLength;
      reportProgress(loaded, file.size, options.onProgress);
    }

    const { attachment } = await client.completeSpaceUpload(spaceId, started.uploadId);
    return attachment;
  } catch (error) {
    if (!(error instanceof SpaceUploadAbortError)) {
      throw error;
    }
    try {
      await client.abortSpaceUpload(spaceId, started.uploadId);
    } catch {
      /* best-effort cleanup */
    }
    throw error;
  }
}
