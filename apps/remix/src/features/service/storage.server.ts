import { join } from "path";

import invariant from "@gs/utils/invariant";

import {
  deleteCachedKey,
  deleteCachedKeysWith,
  fetchCachedKey,
} from "./cache.server";
import { type StorageObject, getStorageBackend } from "./storage-backend";

const cacheKey = "storage";

export type StorageDir = {
  dirs: string[];
  files: StorageFile[];
};
export type StorageFile = {
  id: string;
  name: string;
  contentType: string;
  size: number;
  createTimestamp: string;
  updateTimestamp: string;
  linkUrl: string;
};
export type StorageMetadata = Awaited<ReturnType<typeof Storage.queryMetadata>>;

export default class Storage {
  static #createCacheKey = (path: string) => [cacheKey, path].filter(Boolean);

  static queryMetadata = async () => getStorageBackend().queryMetadata();

  static invalidateCacheByPath = (path: string) =>
    deleteCachedKey(this.#createCacheKey(path));

  static invalidateCacheAll = (path?: string) =>
    deleteCachedKeysWith(path ? this.#createCacheKey(path) : cacheKey);

  // Queries

  static queryAssetExists = async (path: string): Promise<boolean> =>
    fetchCachedKey(this.#createCacheKey(path), () =>
      getStorageBackend().exists(path),
    );

  static queryAssetPublicUrl = async (
    path: string,
  ): Promise<string | undefined> =>
    fetchCachedKey(this.#createCacheKey(path), async () => {
      if (await this.queryAssetExists(path)) {
        return getStorageBackend().signedUrl(path);
      }
      return undefined;
    });

  static queryAsset = async (path: string): Promise<StorageFile> => {
    const file = await getStorageBackend().queryFile(path);

    return transformFromStorageObject(file, path);
  };

  static downloadAsset = async (path: string): Promise<File> =>
    getStorageBackend().download(path);

  static queryDir = async (path?: string): Promise<StorageDir> =>
    getStorageBackend()
      .queryDir(path)
      .then((contents) => ({
        ...contents,
        files: contents.files.map((file) =>
          transformFromStorageObject(file, path),
        ),
      }));

  // Mutations

  static mutateAsset = async (filePath: string, file?: string | File) =>
    mutateObject(filePath, file).then((res) => {
      this.invalidateCacheByPath(filePath);
      if (typeof res === "boolean") {
        return res;
      }
      return transformFromStorageObject(res, filePath);
    });

  static mutateDir = async (
    dirPath?: string,
    files: Array<string | File> = [],
  ) => {
    if (files.length === 0) {
      invariant(dirPath, "dirPath is required. Cannot delete all is root.");
      await getStorageBackend().deleteDir(dirPath);
    }

    const resList = await Promise.all(
      files.map((file) => {
        const name = typeof file === "string" ? file : file.name;

        return mutateObject(dirPath ? join(dirPath, name) : name, file);
      }),
    );
    this.invalidateCacheAll(dirPath);

    return resList.map((res) => {
      if (typeof res === "boolean") {
        return res;
      }
      return transformFromStorageObject(res);
    });
  };
}

// Helpers

/** Delete (no file), rename (string) or upload (File). */
async function mutateObject(
  path: string,
  file?: string | File,
): Promise<StorageObject | boolean> {
  const backend = getStorageBackend();

  if (!file) return backend.delete(path);
  if (typeof file === "string") return backend.rename(path, file);

  return backend.upload(path, file);
}

function transformFromStorageObject(
  file: StorageObject,
  url?: string,
): StorageFile {
  return {
    id: file.id,
    name: file.name,
    contentType: file.contentType,
    size: file.size,
    createTimestamp: file.createTimestamp,
    updateTimestamp: file.updateTimestamp,
    linkUrl: url || `/${file.name}`,
  };
}
