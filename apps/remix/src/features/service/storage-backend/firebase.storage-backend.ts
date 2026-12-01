import {
  type FirebaseStorageFile,
  downloadFileFromFirebaseStorage,
  mutateFirebaseStorageDir,
  mutateFirebaseStorageFile,
  queryFirebaseStorageDirContents,
  queryFirebaseStorageFile,
  queryFirebaseStorageFileExists,
  queryFirebaseStorageFileSignedUrl,
  queryFirebaseStorageMetaData,
  uploadFileInFirebaseStorage,
} from "@gs/firebase/storage";

import type { StorageBackend, StorageObject } from "./types";

function toStorageObject(file: FirebaseStorageFile): StorageObject {
  return {
    id: file.id || file.metadata.id,
    name: file.metadata.name,
    contentType: file.metadata.contentType,
    size: Number.parseInt(file.metadata.size, 10),
    createTimestamp: file.metadata.timeCreated,
    updateTimestamp: file.metadata.updated,
  };
}

export const firebaseStorageBackend: StorageBackend = {
  name: "firebase",
  queryMetadata: () => queryFirebaseStorageMetaData(),
  exists: (path) => queryFirebaseStorageFileExists(path),
  signedUrl: (path) => queryFirebaseStorageFileSignedUrl(path),
  queryFile: async (path) =>
    toStorageObject(await queryFirebaseStorageFile(path)),
  queryDir: async (path) => {
    const { dirs, files } = await queryFirebaseStorageDirContents(path);
    return { dirs, files: files.map(toStorageObject) };
  },
  download: (path) => downloadFileFromFirebaseStorage(path),
  upload: async (path, file) =>
    toStorageObject(await uploadFileInFirebaseStorage(path, file)),
  rename: async (path, newPath) => {
    const res = await mutateFirebaseStorageFile(path, newPath);
    return toStorageObject(res as FirebaseStorageFile);
  },
  delete: async (path) =>
    Boolean(await mutateFirebaseStorageFile(path, undefined)),
  deleteDir: async (prefix) => {
    await mutateFirebaseStorageDir(prefix);
  },
};
