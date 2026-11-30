import parsedEnv from "@gs/env";

import { firebaseStorageBackend } from "./firebase.storage-backend";
import { createR2StorageBackend } from "./r2.storage-backend";
import type { StorageBackend } from "./types";

export type { StorageBackend, StorageObject } from "./types";

declare global {
  // oxlint-disable-next-line no-var -- Global declaration
  var storageBackend: StorageBackend | undefined;
}

/** R2 when all R2_* credentials are set, otherwise Firebase Storage. */
export function getStorageBackend(): StorageBackend {
  if (global.storageBackend) return global.storageBackend;

  const {
    R2_ACCOUNT_ID: accountId,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_BUCKET: bucket,
    R2_PUBLIC_URL: publicUrl,
  } = parsedEnv;

  global.storageBackend =
    accountId && accessKeyId && secretAccessKey && bucket
      ? createR2StorageBackend({
          accountId,
          accessKeyId,
          secretAccessKey,
          bucket,
          publicUrl,
        })
      : firebaseStorageBackend;

  return global.storageBackend;
}
