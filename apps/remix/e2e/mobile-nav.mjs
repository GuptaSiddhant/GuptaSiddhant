/**
 * Touch smoke test on an iPhone 13 profile (real taps, not clicks): the
 * header's two-row navigation, the search dialog, the theme toggle and the
 * "On this page" disclosure must all respond to a tap (the old menu button
 * broke under React 19). Also checks that the primary links and the theme
 * toggle work with JavaScript off, that the header does not shift when the
 * page hydrates, and that nothing scrolls sideways at 320px.
 *
 *   BASE_URL=http://localhost:3000 TOC_PATH=/writing/passport-concept node e2e/mobile-nav.mjs
 *
 * Needs `playwright` (with chromium) to be resolvable. Local servers only.
 */
import { createRequire } from "node:module";

// createRequire (not `import`) so a globally installed playwright resolves too.
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const tocPath = process.env.TOC_PATH ?? "/writing/passport-concept";
const url = (path) => new URL(path, baseUrl).toString();

const browser = await chromium.launch();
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
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

async function mobilePage(options = {}) {
  const context = await browser.newContext({
    ...devices["iPhone 13"],
    ...options,
  });

  return { context, page: await context.newPage() };
}

// With JavaScript -------------------------------------------------------------
{
  const { context, page } = await mobilePage();
  await page.goto(url("/"), { waitUntil: "networkidle" });

  await check(
    "the primary links are visible in a second header row, no menu button",
    async () => {
      const nav = page.getByRole("navigation", { name: "Primary" });
      for (const name of ["Work", "Experience", "Contact"]) {
        await nav
          .getByRole("link", { name })
          .waitFor({ state: "visible", timeout: 3000 });
      }
      assert(
        (await page.getByRole("button", { name: /menu/i }).count()) === 0,
        "found a menu button",
      );
      const [brand, links] = await Promise.all([
        page.locator(".site-header .brand").boundingBox(),
        nav.boundingBox(),
      ]);
      assert(
        links.y >= brand.y + brand.height - 1,
        "nav is not below the brand row",
      );
    },
  );

  await check("tapping a nav link navigates and marks it current", async () => {
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Work" })
      .tap();
    await page.waitForURL("**/work");
    const link = page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Work" });
    await page.waitForFunction(
      () =>
        document
          .querySelector('.primary-nav a[href="/work"]')
          ?.getAttribute("aria-current") === "page",
      null,
      { timeout: 3000 },
    );
    assert(
      (await link.getAttribute("aria-current")) === "page",
      "Work is not current",
    );
  });

  await check(
    "tapping Search opens a named modal and focuses the field",
    async () => {
      const trigger = page
        .locator("header")
        .getByRole("button", { name: "Search" });
      await trigger.tap();
      const dialog = page.getByRole("dialog", { name: "Search" });
      await dialog.waitFor({ state: "visible", timeout: 3000 });
      const focused = await page.evaluate(() => document.activeElement?.id);
      assert(focused === "search-input", `focus is on #${focused}`);
      // Full-screen sheet on a phone.
      const box = await dialog.boundingBox();
      const viewport = page.viewportSize();
      assert(
        box.width >= viewport.width - 1 && box.height >= viewport.height - 1,
        `dialog is ${box.width}x${box.height} in ${viewport.width}x${viewport.height}`,
      );
    },
  );

  await check(
    "typing announces the result count in a status region",
    async () => {
      await page.keyboard.type("react");
      await page.waitForFunction(
        () =>
          /result/.test(
            document.querySelector('dialog [role="status"]')?.textContent ?? "",
          ),
        null,
        { timeout: 5000 },
      );
    },
  );

  await check(
    "the visible Close button closes it and focus returns to the trigger",
    async () => {
      await page
        .getByRole("dialog", { name: "Search" })
        .getByRole("button", { name: "Close" })
        .tap();
      await page
        .getByRole("dialog", { name: "Search" })
        .waitFor({ state: "hidden", timeout: 3000 });
      const label = await page.evaluate(
        () => document.activeElement?.closest("button")?.textContent,
      );
      assert(/Search/.test(label ?? ""), `focus is on "${label}"`);
    },
  );

  await check(
    "Escape closes the dialog and focus returns to the trigger",
    async () => {
      await page
        .locator("header")
        .getByRole("button", { name: "Search" })
        .tap();
      await page
        .getByRole("dialog", { name: "Search" })
        .waitFor({ state: "visible" });
      await page.keyboard.press("Escape");
      await page
        .getByRole("dialog", { name: "Search" })
        .waitFor({ state: "hidden", timeout: 3000 });
      const label = await page.evaluate(
        () => document.activeElement?.closest("button")?.textContent,
      );
      assert(/Search/.test(label ?? ""), `focus is on "${label}"`);
    },
  );

  await check(
    "tapping a search result navigates and closes the dialog",
    async () => {
      await page
        .locator("header")
        .getByRole("button", { name: "Search" })
        .tap();
      const dialog = page.getByRole("dialog", { name: "Search" });
      await dialog
        .getByRole("link")
        .first()
        .waitFor({ state: "visible", timeout: 5000 });
      const href = await dialog.getByRole("link").first().getAttribute("href");
      await dialog.getByRole("link").first().tap();
      await page.waitForURL(`**${href.split("#")[0]}*`);
      await dialog.waitFor({ state: "hidden", timeout: 3000 });
    },
  );

  await check("the theme toggle flips theme and name on tap", async () => {
    const toggle = page.locator("header form").getByRole("button");
    const before = await toggle.innerText();
    const themeBefore = await page.evaluate(
      () => document.documentElement.dataset.theme ?? "",
    );
    await toggle.tap();
    await page.waitForFunction(
      (t) => (document.documentElement.dataset.theme ?? "") !== t,
      themeBefore,
    );
    const after = await page
      .locator("header form")
      .getByRole("button")
      .innerText();
    assert(before !== after, `name did not change (${before})`);
  });

  await page.goto(url(tocPath), { waitUntil: "networkidle" });

  await check("table of contents disclosure opens on tap", async () => {
    const toggle = page.locator("summary", { hasText: "On this page" });
    await toggle.tap();
    const open = await toggle.evaluate((el) => el.parentElement.open);
    assert(open, "details did not open");
  });

  await context.close();
}

// Without JavaScript ----------------------------------------------------------
{
  const { context, page } = await mobilePage({ javaScriptEnabled: false });

  await check(
    "without JS the header is the same height as with JS (no layout shift)",
    async () => {
      await page.goto(url("/"), { waitUntil: "load" });
      const noJs = await page.locator(".site-header").boundingBox();
      const withJs = await browser.newContext({ ...devices["iPhone 13"] });
      const jsPage = await withJs.newPage();
      await jsPage.goto(url("/"), { waitUntil: "networkidle" });
      const js = await jsPage.locator(".site-header").boundingBox();
      await withJs.close();
      assert(
        Math.abs(noJs.height - js.height) < 1,
        `${noJs.height} vs ${js.height}`,
      );
    },
  );

  await check("without JS the primary links navigate", async () => {
    await page.goto(url("/"), { waitUntil: "load" });
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Experience" })
      .click();
    await page.waitForURL("**/experience");
  });

  await check(
    "without JS the theme toggle posts the form, sets the opposite theme and returns to the page",
    async () => {
      for (const scheme of ["light", "dark"]) {
        const noJs = await browser.newContext({
          ...devices["iPhone 13"],
          javaScriptEnabled: false,
          colorScheme: scheme,
        });
        const p = await noJs.newPage();
        await p.goto(url("/contact"), { waitUntil: "load" });
        await p.locator("header form").getByRole("button").click();
        await p.waitForURL("**/contact");
        const theme = await p.evaluate(
          () => document.documentElement.dataset.theme,
        );
        const expected = scheme === "light" ? "dark" : "light";
        await noJs.close();
        assert(theme === expected, `from ${scheme} OS theme became "${theme}"`);
      }
    },
  );

  await context.close();
}

// Narrow screens --------------------------------------------------------------
{
  const context = await browser.newContext({
    viewport: { width: 320, height: 640 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();

  for (const path of ["/", "/work", "/experience", "/contact"]) {
    await check(`no sideways scroll at 320px on ${path}`, async () => {
      await page.goto(url(path), { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      assert(overflow <= 0, `page is ${overflow}px too wide`);
    });
  }

  await check(
    "every header control is at least 24px (WCAG 2.5.8) and the links fit",
    async () => {
      await page.goto(url("/"), { waitUntil: "networkidle" });
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("header a, header button")]
          .map((el) => ({
            text: el.textContent.trim(),
            ...el.getBoundingClientRect().toJSON(),
          }))
          .filter((r) => r.width > 0 && (r.width < 24 || r.height < 24)),
      );
      assert(small.length === 0, `too small: ${JSON.stringify(small)}`);
      const clipped = await page.evaluate(() => {
        const ul = document.querySelector(".primary-nav ul");
        return ul.scrollWidth - ul.clientWidth;
      });
      assert(clipped <= 0, `nav row overflows by ${clipped}px`);
    },
  );

  await context.close();
}

await browser.close();

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
console.log("\nall mobile navigation checks passed");
