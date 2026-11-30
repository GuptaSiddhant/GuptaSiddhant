export interface StorageObject {
  id: string;
  name: string;
  contentType: string;
  size: number;
  createTimestamp: string;
  updateTimestamp: string;
}

export interface StorageBucketMetadata {
  id: string;
  link: string;
  name: string;
  location: string;
  updateTimestamp: string;
}

/**
 * Where files are stored: Firebase Storage (default) or Cloudflare R2 (when
 * the R2_* variables are set). `Storage` (caching, public API) sits on top.
 */
export interface StorageBackend {
  readonly name: "firebase" | "r2";
  queryMetadata(): Promise<StorageBucketMetadata>;
  exists(path: string): Promise<boolean>;
  /** A URL a browser can fetch (signed, or public). Returns `path` if it already is one. */
  signedUrl(path: string): Promise<string>;
  queryFile(path: string): Promise<StorageObject>;
  /** Direct children of `path`: sub-directory prefixes and files. */
  queryDir(path?: string): Promise<{ dirs: string[]; files: StorageObject[] }>;
  download(path: string): Promise<File>;
  upload(path: string, file: File): Promise<StorageObject>;
  /** Renames (moves) the object, returns the new object. */
  rename(path: string, newPath: string): Promise<StorageObject>;
  delete(path: string): Promise<boolean>;
  deleteDir(prefix: string): Promise<void>;
}
