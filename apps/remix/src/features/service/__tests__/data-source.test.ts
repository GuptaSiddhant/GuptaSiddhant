/**
 * Data-source contract tests, run against a local `file:` libSQL database
 * seeded from backup/backup.json through the gs-db migration code. The same
 * `describeDataSourceContract` can be pointed at the Firestore implementation
 * with an emulator.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createNodeDb, migrateDb } from "gs-db/node";
import {
  importData,
  readBackupFile,
  transformFirestoreData,
} from "gs-db/migrate";
import { afterAll, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import type { DataSource } from "../data-source";
import {
  createTursoDataSource,
  deepMerge,
  rowToDocument,
  unwrapJsonString,
} from "../data-source/turso.data-source";

const backupPath = join(
  new URL(".", import.meta.url).pathname,
  "../../../../../../backup/backup.json",
);

type Doc = { id: string } & Record<string, any>;

let dir: string;
let dbUrl: string;
let dataSource: DataSource;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "gs-remix-turso-"));
  dbUrl = `file:${join(dir, "test.db")}`;
  const db = createNodeDb({ url: dbUrl });
  await migrateDb(db);
  const { data } = transformFirestoreData(await readBackupFile(backupPath));
  await importData(db, data);
  dataSource = createTursoDataSource(db);
});

afterAll(() => rmSync(dir, { recursive: true, force: true }));

function describeDataSourceContract(name: string, get: () => DataSource) {
  describe(`DataSource contract (${name})`, () => {
    it("lists document ids per model", async () => {
      const ds = get();
      expect(await ds.queryKeys("projects")).toHaveLength(14);
      expect(await ds.queryKeys("blog")).toHaveLength(1);
      expect(await ds.queryKeys("career")).toHaveLength(9);
      expect(await ds.queryKeys("education")).toHaveLength(5);
      expect(await ds.queryKeys("testimonies")).toHaveLength(5);
      expect(await ds.queryKeys("about")).toEqual(
        expect.arrayContaining(["info", "skills"]),
      );
      expect((await ds.queryKeys("index")).sort()).toEqual([
        "blog",
        "career",
        "education",
        "projects",
      ]);
    });

    it("returns project documents with ISO dates and no nulls", async () => {
      const ds = get();
      const [id] = await ds.queryKeys("projects");
      const doc = await ds.queryById<Doc>("projects", id!);

      expect(doc.id).toBe(id);
      expect(doc.title).toEqual(expect.any(String));
      expect(new Date(doc.dateStart).toISOString()).toBe(doc.dateStart);
      expect(Object.values(doc)).not.toContain(null);
      expect(Array.isArray(doc.tags)).toBe(true);
    });

    it("returns blog, career, education and about documents", async () => {
      const ds = get();
      const [blogId] = await ds.queryKeys("blog");
      const blog = await ds.queryById<Doc>("blog", blogId!);
      expect(blog.title).toEqual(expect.any(String));
      expect(blog.date).toMatch(/^\d{4}-\d{2}-\d{2}T/);

      const [careerId] = await ds.queryKeys("career");
      const career = await ds.queryById<Doc>("career", careerId!);
      expect(career.position).toEqual(expect.any(String));
      expect(career.startDate).toMatch(/^\d{4}-/);

      const [eduId] = await ds.queryKeys("education");
      const edu = await ds.queryById<Doc>("education", eduId!);
      expect(edu.school).toEqual(expect.any(String));

      const info = await ds.queryById<Doc>("about", "info");
      expect(info.name).toEqual(expect.any(String));
      const skills = await ds.queryById<Doc>("about", "skills");
      expect(skills.id).toBe("skills");
    });

    it("unwraps JSON-encoded strings", async () => {
      const ds = get();
      for (const id of await ds.queryKeys("projects")) {
        const { content } = await ds.queryById<Doc>("projects", id);
        if (typeof content === "string") {
          expect(content.startsWith('"') && content.endsWith('"')).toBe(false);
        }
      }
      const info = await ds.queryById<Doc>("about", "info");
      const code = info.terminalResume?.code;
      if (typeof code === "string") expect(code.startsWith('"')).toBe(false);
    });

    it("serves the index document shape: items keyed by id", async () => {
      const ds = get();
      const doc = await ds.queryById<Doc>("index", "projects");
      const items = Object.values(doc).filter((v) => typeof v !== "string");

      expect(doc.id).toBe("projects");
      expect(items).toHaveLength(14);
      for (const item of items) {
        expect(item).toMatchObject({
          model: "projects",
          title: expect.any(String),
          linkUrl: expect.stringMatching(/^\/projects\/.+\/$/),
        });
        expect(typeof item.draft).toBe("boolean");
      }
    });

    it("throws for a missing document", async () => {
      await expect(get().queryById("projects", "no-such-id")).rejects.toThrow(
        /does not exist/,
      );
    });

    it("deep-merges nested objects and replaces arrays (merge: true)", async () => {
      const ds = get();
      const hero = { title: "A", adjectives: ["x", "y"] };
      await ds.mutateById("about", "info", { id: "info", hero } as any);

      await ds.mutateById("about", "info", {
        id: "info",
        hero: { title: "B" },
      } as any);
      let info = await ds.queryById<Doc>("about", "info");
      expect(info.hero).toEqual({ title: "B", adjectives: ["x", "y"] });
      expect(info.name).toEqual(expect.any(String));

      await ds.mutateById("about", "info", {
        id: "info",
        hero: { adjectives: ["z"] },
      } as any);
      info = await ds.queryById<Doc>("about", "info");
      expect(info.hero).toEqual({ title: "B", adjectives: ["z"] });
    });

    it("merges, creates and deletes documents (admin write)", async () => {
      const ds = get();
      const id = "contract-test-post";
      const date = "2024-05-06T07:08:09.000Z";

      await ds.mutateById("blog", id, {
        id,
        title: "Hello",
        date,
        content: "# Body",
        tags: ["a"],
      } as any);
      let doc = await ds.queryById<Doc>("blog", id);
      expect(doc).toMatchObject({ title: "Hello", date, tags: ["a"] });

      // Partial update keeps the fields that are not sent.
      await ds.mutateById("blog", id, { id, title: "Hello again" } as any);
      doc = await ds.queryById<Doc>("blog", id);
      expect(doc).toMatchObject({
        title: "Hello again",
        date,
        content: "# Body",
      });
      expect(await ds.queryKeys("blog")).toContain(id);

      await ds.mutateById("blog", id);
      await expect(ds.queryById("blog", id)).rejects.toThrow(/does not exist/);
      expect(await ds.queryKeys("blog")).not.toContain(id);
    });
  });
}

describeDataSourceContract("turso", () => dataSource);

describe("deepMerge (Firestore merge: true semantics)", () => {
  it("merges plain objects recursively and replaces arrays and scalars", () => {
    expect(
      deepMerge(
        { a: { b: 1, c: { d: 2, e: 3 } }, list: [1, 2], s: "x" },
        { a: { c: { d: 9 } }, list: [3], s: "y" },
      ),
    ).toEqual({ a: { b: 1, c: { d: 9, e: 3 } }, list: [3], s: "y" });
  });
});

describe("row mapping", () => {
  it("unwraps only JSON string literals", () => {
    expect(unwrapJsonString('"## a\\nb"')).toBe("## a\nb");
    expect(unwrapJsonString("plain")).toBe("plain");
    expect(unwrapJsonString('"not json')).toBe('"not json');
    expect(unwrapJsonString('"a" and "b"')).toBe('"a" and "b"');
    expect(unwrapJsonString("[1]")).toBe("[1]");
  });

  it("maps dates to ISO strings and drops nulls", () => {
    expect(
      rowToDocument({
        id: "x",
        date: new Date("2020-01-02T03:04:05.000Z"),
        subtitle: null,
        content: '"hi"',
        terminalResume: { code: '"ls"', copyText: "ls" },
      }),
    ).toEqual({
      id: "x",
      date: "2020-01-02T03:04:05.000Z",
      content: "hi",
      terminalResume: { code: "ls", copyText: "ls" },
    });
  });
});

describe("models on Turso (env-switched Database)", () => {
  type Models = {
    projects: typeof import("../../models/projects.server");
    blog: typeof import("../../models/blog.server");
    career: typeof import("../../models/career.server");
    education: typeof import("../../models/education.server");
    about: typeof import("../../models/about.server");
    users: typeof import("../../models/users.server");
    database: typeof import("../database.server");
  };
  let m: Models;

  beforeAll(async () => {
    vi.resetModules();
    vi.stubEnv("TURSO_DATABASE_URL", dbUrl);
    vi.stubEnv("SESSION_SECRET", "test");
    vi.stubEnv("FIREBASE_API_KEY", "test");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test");
    vi.stubEnv(
      "FIREBASE_SERVICE_ACCOUNT_KEY",
      JSON.stringify({
        type: "service_account",
        project_id: "test",
        private_key_id: "test",
        private_key: "test",
        client_id: "test",
        auth_uri: "https://example.com/auth",
        token_uri: "https://example.com/token",
      }),
    );
    (globalThis as any).__IS_DEV__ = false;
    (globalThis as any).dataSource = undefined;

    m = {
      projects: await import("../../models/projects.server"),
      blog: await import("../../models/blog.server"),
      career: await import("../../models/career.server"),
      education: await import("../../models/education.server"),
      about: await import("../../models/about.server"),
      users: await import("../../models/users.server"),
      database: await import("../database.server"),
    };
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    (globalThis as any).dataSource = undefined;
  });

  it("uses the Turso data source when TURSO_DATABASE_URL is set", async () => {
    const { getDataSource } = await import("../data-source");
    expect(getDataSource().name).toBe("turso");
  });

  it("lists projects (summary items, newest first, no drafts)", async () => {
    const items = await m.projects.getProjectsSummaryItems();

    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => !item.draft)).toBe(true);
    const dates = items.map((item) => item.date ?? "");
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("reads a project with a cover", async () => {
    const [id] = await m.projects.getProjectsKeys();
    const project = await m.projects.getProject(id!);

    expect(project.id).toBe(id);
    expect(project.title).toEqual(expect.any(String));
    expect(project.cover).toBe(project.gallery?.[0]?.url);
  });

  it("lists and reads blog posts", async () => {
    const [id] = await m.blog.getBlogKeys();
    const post = await m.blog.getBlogPost(id!);

    expect(Array.isArray(await m.blog.getBlogSummaryItems())).toBe(true);
    expect(post.id).toBe(id);
    expect(post.title).toEqual(expect.any(String));
  });

  it("reads career and education, raw and as summary items", async () => {
    const [careerId] = await m.career.getCareerKeys();
    const raw = await m.career.getCareerItem(careerId!, false);
    const summary = await m.career.getCareerItem(careerId!, true);
    expect(raw.position).toEqual(expect.any(String));
    expect(summary.model).toBe("career");
    expect(summary.title).toBe(raw.position);
    expect((await m.career.getCareerSummaryItems()).length).toBeGreaterThan(0);

    const [eduId] = await m.education.getEducationKeys();
    const edu = await m.education.getEducationItem(eduId!, true);
    expect(edu.model).toBe("education");
    expect(
      (await m.education.getEducationSummaryItems()).length,
    ).toBeGreaterThan(0);
  });

  it("reads about info and skills", async () => {
    const info = await m.about.getAboutInfo();
    const skills = await m.about.getAboutSkills();

    expect(info.id).toBe("info");
    expect(info.name).toEqual(expect.any(String));
    expect(skills.id).toBe("skills");
  });

  it("writes through Database, invalidating the cached document and keys", async () => {
    const db = m.blog.getBlogDatabase();
    const id = "admin-write-test";
    const before = await db.queryKeys();
    expect(before).not.toContain(id);

    await db.mutateById(id, {
      id,
      title: "Written by admin",
      date: "2025-01-02T00:00:00.000Z",
    } as any);

    expect(await db.queryKeys()).toContain(id);
    expect((await db.queryById(id)).title).toBe("Written by admin");

    // The index (summary) is derived, so the new post shows up there too.
    const items = await m.blog.getBlogSummaryItems();
    expect(items.map((item) => item.id)).toContain(id);

    await db.mutateById(id);
    expect(await db.queryKeys()).not.toContain(id);
  });
});
