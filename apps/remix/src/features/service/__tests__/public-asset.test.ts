import { describe, expect, test } from "vite-plus/test";

import { isPublicAssetPath } from "../public-asset";

describe("isPublicAssetPath", () => {
  test.each([
    "klarna/klarna-hero.jpg",
    "quickbytz/qb-demo.mp4",
    "backup-tool/cover.png",
    "klarna/backup/cover.png",
  ])("allows %s", (path) => {
    expect(isPublicAssetPath(path)).toBe(true);
  });

  test.each([
    "backup/backup-2023-03-23T13:23:57.532Z.json",
    "/backup/backup.json",
    "//backup//backup.json",
    "Backup/backup.json",
    "klarna/../backup/backup.json",
    "./backup/backup.json",
  ])("blocks %s", (path) => {
    expect(isPublicAssetPath(path)).toBe(false);
  });
});
