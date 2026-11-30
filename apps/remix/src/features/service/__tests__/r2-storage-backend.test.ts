import { describe, expect, it } from "vite-plus/test";

import { createR2StorageBackend } from "../storage-backend/r2.storage-backend";

const config = {
  accountId: "acct",
  accessKeyId: "key",
  secretAccessKey: "secret",
  bucket: "bucket",
};

describe("R2 storage backend URLs", () => {
  it("uses R2_PUBLIC_URL when set", async () => {
    const backend = createR2StorageBackend({
      ...config,
      publicUrl: "https://files.example.com/",
    });

    expect(await backend.signedUrl("/ignored")).toBe("/ignored");
    expect(await backend.signedUrl("a/b.png")).toBe(
      "https://files.example.com/a/b.png",
    );
  });

  it("presigns a one-day URL otherwise (no network needed)", async () => {
    const backend = createR2StorageBackend(config);
    const url = new URL(await backend.signedUrl("a/b.png"));

    expect(url.host).toBe("bucket.acct.r2.cloudflarestorage.com");
    expect(url.pathname).toBe("/a/b.png");
    expect(url.searchParams.get("X-Amz-Expires")).toBe("86400");
    expect(url.searchParams.get("X-Amz-Signature")).toBeTruthy();
  });
});
