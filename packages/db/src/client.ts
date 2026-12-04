import { createClient } from "@libsql/client/web";
import { drizzle } from "drizzle-orm/libsql/web";

import * as schema from "./schema.ts";

export interface CreateDbOptions {
  /** `libsql://...` or `https://...` (Turso). Local `file:` URLs: see `gs-db/node`. */
  url: string;
  authToken?: string;
}

export type Db = ReturnType<typeof createDb>;

/**
 * Pure-JS (HTTP/WebSocket) client for remote Turso URLs. It never loads the
 * native `libsql` binding, so it is safe in bundled serverless functions.
 * For `file:` / `:memory:` use `createNodeDb` from `gs-db/node`.
 */
export function createDb({ url, authToken }: CreateDbOptions) {
  if (/^(file:|:memory:)/.test(url)) {
    throw new Error(
      "createDb only supports remote libsql:// or https:// URLs; use createNodeDb from 'gs-db/node' for file: URLs",
    );
  }
  const client = createClient({ url, authToken: authToken || undefined });
  return drizzle(client, { schema });
}

/** Reads TURSO_DATABASE_URL / TURSO_AUTH_TOKEN. */
export function createDbFromEnv(env: NodeJS.ProcessEnv = process.env) {
  const url = env.TURSO_DATABASE_URL;
  if (!url) throw new Error("TURSO_DATABASE_URL is not set");
  return createDb({ url, authToken: env.TURSO_AUTH_TOKEN });
}
