import { createDb } from "gs-db";

import parsedEnv from "@gs/env";

import { firestoreDataSource } from "./firestore.data-source";
import { createTursoDataSource } from "./turso.data-source";
import type { DataSource } from "./types";

export type { DataSource, DataSourceDocument } from "./types";

declare global {
  // oxlint-disable-next-line no-var -- Global declaration
  var dataSource: DataSource | undefined;
}

/**
 * Turso when TURSO_DATABASE_URL is set, otherwise Firestore. Memoised on
 * `global` so dev reloads reuse the connection.
 */
export function getDataSource(): DataSource {
  if (global.dataSource) return global.dataSource;

  const url = parsedEnv.TURSO_DATABASE_URL;
  global.dataSource = url
    ? createTursoDataSource(
        createDb({ url, authToken: parsedEnv.TURSO_AUTH_TOKEN }),
      )
    : firestoreDataSource;

  return global.dataSource;
}
