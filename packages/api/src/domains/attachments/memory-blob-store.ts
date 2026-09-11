import { randomUUID } from "node:crypto";
import type { AttachmentId, BlobStore } from "@denser/contracts";
import type { AttachRowStore } from "./types.js";

type Session = {
  attachmentId: AttachmentId;
  storageKey: string;
  parts: Uint8Array[];
};

/**
 * In-process BlobStore for Testcontainers e2e / local without S3.
 * Selected with `BLOB_STORE_ADAPTER=memory`.
 */
export function createMemoryBlobStore(rowStore: AttachRowStore): BlobStore {
  const sessions = new Map<string, Session>();
  const objects = new Map<string, Uint8Array>();

  return {
    async createUpload(input) {
      const uploadId = randomUUID();
      const storageKey = `memory/${uploadId}/${input.filename}`;
      const { id } = await rowStore.create({
        rootSpaceId: input.rootSpaceId,
        conversationId: input.conversationId ?? null,
        uploadedBy: input.uploadedBy,
        storageKey,
        mimeType: input.mimeType,
        originalFilename: input.filename,
        byteSize: input.byteSize,
      });
      sessions.set(uploadId, { attachmentId: id, storageKey, parts: [] });
      return { attachmentId: id, upload: { uploadId } };
    },
    async uploadPart({ uploadId, data }) {
      const session = sessions.get(uploadId);
      if (!session) throw new Error(`No active upload session for uploadId ${uploadId}`);
      session.parts.push(data);
    },
    async abortUpload(uploadId) {
      const session = sessions.get(uploadId);
      if (!session) return;
      sessions.delete(uploadId);
      await rowStore.deleteById(session.attachmentId).catch(() => undefined);
    },
    async completeUpload(uploadId) {
      const session = sessions.get(uploadId);
      if (!session) throw new Error(`No active upload session for uploadId ${uploadId}`);
      const total = session.parts.reduce((n, p) => n + p.byteLength, 0);
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const part of session.parts) {
        merged.set(part, offset);
        offset += part.byteLength;
      }
      objects.set(session.storageKey, merged);
      sessions.delete(uploadId);
      return { storageKey: session.storageKey };
    },
    async getUrl(storageKey) {
      return `memory://blob/${storageKey}`;
    },
    async readObject(storageKey) {
      return objects.get(storageKey) ?? new Uint8Array(0);
    },
    async putObject(storageKey, body) {
      objects.set(storageKey, body);
    },
    async deleteObject(storageKey) {
      objects.delete(storageKey);
    },
  };
}
