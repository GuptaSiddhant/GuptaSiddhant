import { describe, expect, it, vi } from "vite-plus/test";

const webCreateClient = vi.hoisted(() => vi.fn(() => ({})));
vi.mock("@libsql/client/web", () => ({ createClient: webCreateClient }));
vi.mock("drizzle-orm/libsql/web", () => ({ drizzle: vi.fn(() => ({})) }));

import { createDb } from "../client.ts";

describe("createDb", () => {
  it("uses the web client for libsql:// URLs", () => {
    createDb({ url: "libsql://x.turso.io", authToken: "t" });
    expect(webCreateClient).toHaveBeenCalledWith({
      url: "libsql://x.turso.io",
      authToken: "t",
    });
  });

  it("rejects file: URLs (use gs-db/node)", () => {
    expect(() => createDb({ url: "file:./a.db" })).toThrow(/gs-db\/node/);
  });
});
