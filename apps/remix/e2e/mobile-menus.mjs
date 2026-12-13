/**
 * Touch smoke test: on an iPhone 13 the header menu button and the mobile
 * "On this page" disclosure must both open (the old @reach/menu-button broke
 * under React 19).
 *
 *   BASE_URL=http://localhost:3000 TOC_PATH=/projects/some-project node e2e/mobile-menus.mjs
 *
 * Needs `playwright` (with a chromium/webkit browser) to be resolvable.
 */
import { createRequire } from "node:module";

// createRequire (not `import`) so a globally installed playwright resolves too.
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const tocPath = process.env.TOC_PATH ?? "/blog/passport-concept/";

const browser = await chromium.launch();
const context = await browser.newContext({ ...devices["iPhone 13"] });
const page = await context.newPage();
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

await page.goto(baseUrl, { waitUntil: "networkidle" });

await check("menu button opens the main navigation on tap", async () => {
  const button = page.getByRole("button", { name: "Menu", exact: true });
  await button.tap();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Work" })
    .waitFor({ state: "visible", timeout: 3000 });
  if ((await button.getAttribute("aria-expanded")) !== "true") {
    throw new Error("aria-expanded is not true");
  }
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden", timeout: 3000 });
});

await page.goto(new URL(tocPath, baseUrl).toString(), {
  waitUntil: "networkidle",
});

await check("table of contents disclosure opens on tap", async () => {
  const toggle = page.locator("summary", { hasText: "On this page" });
  await toggle.tap();
  const open = await toggle.evaluate((el) => el.parentElement.open);
  if (!open) {
    throw new Error("details did not open");
  }
});

await browser.close();

if (failures.length > 0) {
  console.error(`${failures.length} check(s) failed`);
  process.exit(1);
}
