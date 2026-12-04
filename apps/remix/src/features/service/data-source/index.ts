import { type Db, createDb } from "gs-db";

import parsedEnv from "@gs/env";

import { firestoreDataSource } from "./firestore.data-source";
import { createTursoDataSource } from "./turso.data-source";
import type { DataSource } from "./types";

export type { DataSource, DataSourceDocument } from "./types";

declare global {
  // oxlint-disable-next-line no-var -- Global declaration
  var dataSource: DataSource | undefined;
}

const isLocalUrl = (url: string) => /^(file:|:memory:)/.test(url);

/**
 * Local `file:` databases (local runs, tests) need the native libsql binding,
 * which must never be part of the deployed server bundle. The specifier is
 * built at runtime so bundlers and the Vercel tracer cannot see it; remote
 * URLs use the pure-JS web client from `gs-db` instead.
 */
function createLocalTursoDataSource(url: string): DataSource {
  const nodeModule = "gs-db/" + "node";
  const source = import(/* @vite-ignore */ nodeModule).then(
    (mod: { createNodeDb(options: { url: string }): Db }) =>
      createTursoDataSource(mod.createNodeDb({ url })),
  );
  return {
    name: "turso",
    queryById: (model, id) => source.then((s) => s.queryById(model, id)),
    queryKeys: (model) => source.then((s) => s.queryKeys(model)),
    mutateById: (model, id, data) =>
      source.then((s) => s.mutateById(model, id, data)),
  };
}

/**
 * Turso when TURSO_DATABASE_URL is set, otherwise Firestore. Memoised on
 * `global` so dev reloads reuse the connection.
 */
export function getDataSource(): DataSource {
  if (global.dataSource) return global.dataSource;

  const url = parsedEnv.TURSO_DATABASE_URL;
  global.dataSource = !url
    ? firestoreDataSource
    : isLocalUrl(url)
      ? createLocalTursoDataSource(url)
      : createTursoDataSource(
          createDb({ url, authToken: parsedEnv.TURSO_AUTH_TOKEN }),
        );

  return global.dataSource;
}
