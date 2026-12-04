/**
 * Node-only helpers (native libsql binding). Never import this from the app
 * server bundle: use it for local `file:` databases, tests and migrations.
 */
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

import type { CreateDbOptions, Db } from "./client.ts";
import * as schema from "./schema.ts";

/** Node client: supports `file:`, `:memory:` and remote URLs. */
export function createNodeDb({ url, authToken }: CreateDbOptions): Db {
  const client = createClient({ url, authToken: authToken || undefined });
  return drizzle(client, { schema }) as unknown as Db;
}

/** Applies the generated SQL migrations in `packages/db/drizzle`. */
export async function migrateDb(db: Db) {
  await migrate(db as unknown as ReturnType<typeof drizzle<typeof schema>>, {
    migrationsFolder: new URL("../drizzle", import.meta.url).pathname,
  });
}
