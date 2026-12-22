/** Bucket folders that hold private data (database backups). */
const PRIVATE_FOLDERS = ["backup"];

/**
 * Whether anyone may read this storage path through the site. The bucket also
 * holds database backups; only the admin pages may read those, and they talk
 * to the storage backend directly.
 */
export function isPublicAssetPath(path: string): boolean {
  const segments = path.split(/[/\\]+/).filter(Boolean);
  if (segments.some((segment) => segment === "." || segment === "..")) {
    return false;
  }

  return !PRIVATE_FOLDERS.includes(segments[0]?.toLowerCase());
}
