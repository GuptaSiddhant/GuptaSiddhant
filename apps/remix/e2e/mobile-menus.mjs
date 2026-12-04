/**
 * Touch smoke test: on an iPhone 13 the header hamburger and the floating
 * table-of-contents button must both open (they broke under React 19 with the
 * old @reach/menu-button).
 *
 *   BASE_URL=http://localhost:3000 TOC_PATH=/blog/some-post node e2e/mobile-menus.mjs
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

await check("hamburger opens the main navigation on tap", async () => {
  const button = page.getByRole("button", { name: "Menu", exact: true });
  await button.tap();
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Projects" })
    .waitFor({ state: "visible", timeout: 3000 });
  if ((await button.getAttribute("aria-expanded")) !== "true") {
    throw new Error("aria-expanded is not true");
  }
  await button.tap();
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Projects" })
    .waitFor({ state: "hidden", timeout: 3000 });
});

await page.goto(new URL(tocPath, baseUrl).toString(), {
  waitUntil: "networkidle",
});

await check("table-of-contents button opens its menu on tap", async () => {
  await page.getByRole("button", { name: "Table of contents" }).tap();
  await page
    .getByRole("menu", { name: "Table of contents" })
    .getByRole("menuitem")
    .first()
    .waitFor({ state: "visible", timeout: 3000 });
});

await browser.close();

if (failures.length > 0) {
  console.error(`${failures.length} check(s) failed`);
  process.exit(1);
}
