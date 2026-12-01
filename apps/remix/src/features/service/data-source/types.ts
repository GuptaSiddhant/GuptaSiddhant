export interface DataSourceDocument {
  id: string;
}

/**
 * Where documents are stored. `Database` (cache + public API) sits on top of
 * one of these: Firestore (default) or Turso (when TURSO_DATABASE_URL is set).
 * Implementations return the same document shapes: `id` plus the model fields,
 * dates as ISO strings, absent (not null) optional fields.
 */
export interface DataSource {
  readonly name: "firestore" | "turso";
  /** Throws if the document does not exist. */
  queryById<T extends DataSourceDocument>(
    model: string,
    id: string,
  ): Promise<T>;
  queryKeys(model: string): Promise<string[]>;
  /** Merges `data` into the document (creating it), or deletes it if `data` is omitted. */
  mutateById(
    model: string,
    id: string,
    data?: DataSourceDocument,
  ): Promise<unknown>;
}
