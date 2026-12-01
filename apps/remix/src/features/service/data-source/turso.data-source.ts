import { eq, getTableColumns } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { type Db, type IndexModel, queryIndex, schema } from "gs-db";

import type { DataSource, DataSourceDocument } from "./types";

type Table = SQLiteTable & { id: any };

const indexModels: IndexModel[] = ["projects", "blog", "education", "career"];

/** Firestore collection -> table. `about` is handled separately (two tables). */
const tables: Record<string, Table> = {
  projects: schema.projects,
  blog: schema.blog,
  career: schema.career,
  education: schema.education,
  testimonies: schema.testimonies,
  users: schema.users,
};

const aboutTables: Record<string, Table> = {
  info: schema.aboutInfo,
  skills: schema.aboutSkills,
};

function resolveTable(model: string, id?: string): Table | undefined {
  if (model === "about") return id ? aboutTables[id] : undefined;
  if (model === "skills") {
    return id === "skills" ? schema.aboutSkills : undefined;
  }
  return tables[model];
}

/** Wraps a failure with the model name (and keeps the cause). */
async function withModel<R>(model: string, fn: () => Promise<R>): Promise<R> {
  try {
    return await fn();
  } catch (error) {
    // Not-found errors from assertExists are expected; keep them untouched.
    if (error instanceof Error && error.name === "NotFoundError") throw error;
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Turso query failed for ${model}: ${message}`, {
      cause: error,
    });
  }
}

export function createTursoDataSource(db: Db): DataSource {
  return wrapDataSource(createRawTursoDataSource(db));
}

function wrapDataSource(source: DataSource): DataSource {
  return {
    name: source.name,
    queryById: (model, id) =>
      withModel(model, () => source.queryById(model, id)),
    queryKeys: (model) => withModel(model, () => source.queryKeys(model)),
    mutateById: (model, id, data) =>
      withModel(model, () => source.mutateById(model, id, data)),
  };
}

function createRawTursoDataSource(db: Db): DataSource {
  return {
    name: "turso",

    async queryById<T extends DataSourceDocument>(model: string, id: string) {
      if (model === "index") {
        assertExists((indexModels as string[]).includes(id), model, id);
        const items = await queryIndex(db, id as IndexModel, {
          includeDrafts: true,
        });
        // Same shape as the Firestore `index/<model>` document: items by id.
        return {
          id,
          ...Object.fromEntries(items.map((item) => [item.id, item])),
        } as unknown as T;
      }

      const table = resolveTable(model, id);
      assertExists(Boolean(table), model, id);
      const [row] = await db
        .select()
        .from(table as Table)
        .where(eq((table as Table).id, id))
        .limit(1);
      assertExists(Boolean(row), model, id);

      return rowToDocument(row as Record<string, unknown>) as unknown as T;
    },

    async queryKeys(model: string) {
      if (model === "index") return [...indexModels];
      // Skills live in the `about` collection (doc "skills"), not their own.
      if (model === "skills") return [];
      if (model === "about") {
        const rows = await Promise.all(
          Object.values(aboutTables).map((table) =>
            db.select({ id: table.id }).from(table),
          ),
        );
        return rows.flat().map((row) => String(row.id));
      }

      const table = tables[model];
      if (!table) return [];
      const rows = await db
        .select({ id: table.id })
        .from(table)
        .orderBy(table.id);
      return rows.map((row) => String(row.id));
    },

    async mutateById(model, id, data) {
      // The index is derived from the source tables; nothing to write.
      if (model === "index") return;

      const table = resolveTable(model, id);
      if (!table) throw new Error(`Cannot write to model "${model}/${id}"`);

      if (!data) {
        await db.delete(table).where(eq(table.id, id));
        return;
      }

      const row = documentToRow(table, { ...data, id });
      const { id: _id, ...changes } = row;

      // Merge semantics (like Firestore `set(..., { merge: true })`): update
      // an existing row with only the given fields, else create it. An upsert
      // alone would fail on partial data, as the INSERT hits NOT NULL first.
      // Nested plain objects (JSON columns) are deep-merged, arrays replaced.
      const [existing] = await db
        .select()
        .from(table)
        .where(eq(table.id, id))
        .limit(1);
      if (existing) {
        const { id: _existingId, ...set } = deepMerge(
          existing as Record<string, unknown>,
          changes,
        );
        if (Object.keys(set).length > 0) {
          await db
            .update(table)
            .set(set as any)
            .where(eq(table.id, id));
        }
        return;
      }

      await db
        .insert(table)
        .values(row as any)
        .onConflictDoNothing();
    },
  };
}

// Row <-> document mapping (the one place that knows the Firestore shapes)

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    !(v instanceof Date)
  );
}

/** Firestore `merge: true`: plain objects merge recursively, all else is replaced. */
export function deepMerge(
  base: Record<string, unknown>,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  const out = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    out[key] =
      isPlainObject(value) && isPlainObject(base[key])
        ? deepMerge(base[key], value)
        : value;
  }
  return out;
}

function assertExists(condition: boolean, model: string, id: string) {
  if (!condition) {
    const error = new Error(
      `Document with id "${id}" does not exist in "${model}"`,
    );
    error.name = "NotFoundError";
    throw error;
  }
}

/**
 * `content` and `terminalResume.code` appear as JSON-encoded string literals
 * in the Firestore backup (`"\"## header\\n...\""`). The migration does not
 * unwrap them yet, so do it on read; plain strings pass through unchanged.
 */
export function unwrapJsonString<T>(value: T): T {
  if (
    typeof value === "string" &&
    value.length >= 2 &&
    value.startsWith('"') &&
    value.endsWith('"')
  ) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (typeof parsed === "string") return parsed as T;
    } catch {
      // not a JSON string literal
    }
  }
  return value;
}

/** Date -> ISO string, null -> absent, JSON-string unwrapping. */
export function rowToDocument(row: Record<string, unknown>) {
  const doc: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === null || value === undefined) continue;
    if (value instanceof Date) doc[key] = value.toISOString();
    else if (key === "content") doc[key] = unwrapJsonString(value);
    else if (key === "terminalResume") {
      const resume = value as { code?: unknown };
      doc[key] = { ...resume, code: unwrapJsonString(resume.code) };
    } else doc[key] = value;
  }
  return doc;
}

/** ISO string -> Date; unknown fields dropped, null dropped for required columns. */
function documentToRow(table: Table, doc: Record<string, unknown>) {
  const row: Record<string, unknown> = {};
  for (const [key, column] of Object.entries(getTableColumns(table))) {
    let value = doc[key];
    if (value === undefined) continue;
    if (value === null || value === "") {
      if (!column.notNull) row[key] = null;
      continue;
    }
    if (column.dataType === "date" && !(value instanceof Date)) {
      value = new Date(value as string);
    }
    row[key] = value;
  }
  return row;
}
