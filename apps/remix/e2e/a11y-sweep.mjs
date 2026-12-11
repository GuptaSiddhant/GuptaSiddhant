/**
 * Accessibility sweep: axe-core (WCAG 2.0/2.1/2.2 A and AA plus best practice)
 * on every public page, light and dark, at 390px and 1440px, and again with
 * the search dialog open. Also checks duplicate ids, the skip link, target
 * size and a visible focus indicator on every tab stop.
 *
 *   BASE_URL=http://localhost:3000 \
 *   PAGES=/,/work,/work/fa-harmony,/work/arcadia,/experience,/writing,/writing/passport-concept,/contact,/nope \
 *   node e2e/a11y-sweep.mjs
 *
 * Needs `playwright` (with chromium) and `axe-playwright` (for axe-core).
 * Exits 1 on any finding. Point it at a local server only.
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const axeSource = createRequire(require.resolve("axe-playwright"))(
  "axe-core",
).source;

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const paths = (
  process.env.PAGES ??
  "/,/work,/work/fa-harmony,/work/arcadia,/experience,/writing,/writing/passport-concept,/contact,/resume,/this-page-does-not-exist"
).split(",");
const viewports = [
  { name: "390", width: 390, height: 844, mobile: true },
  { name: "1440", width: 1440, height: 900, mobile: false },
];
const schemes = ["light", "dark"];

const failures = [];
let scans = 0;
const fail = (where, message) => {
  failures.push(`${where}: ${message}`);
  console.error(`FAIL ${where}: ${message}`);
};

const browser = await chromium.launch();

async function axe(page, where) {
  await page.evaluate(axeSource);
  const result = await page.evaluate(() =>
    window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: [
          "wcag2a",
          "wcag2aa",
          "wcag21a",
          "wcag21aa",
          "wcag22aa",
          "best-practice",
        ],
      },
    }),
  );
  scans += 1;
  for (const v of result.violations) {
    fail(
      where,
      `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes[0].target.join(" ")}`,
    );
  }
}

/** Every tab stop must show a focus indicator (outline or ring shadow). */
async function checkFocus(page, where) {
  const count = await page.evaluate(
    () =>
      document.querySelectorAll(
        'a[href], button:not([disabled]), input:not([type=hidden]), select, textarea, summary, [tabindex="0"]',
      ).length,
  );
  const seen = new Set();
  await page.evaluate(() => document.activeElement?.blur());
  for (let i = 0; i < Math.min(count + 2, 80); i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const ring =
        (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2) ||
        (s.boxShadow !== "none" && /\d+px/.test(s.boxShadow));
      // Stretched-link cards draw the ring on an ancestor via :has().
      let host = null;
      for (let p = el.parentElement; p && !host; p = p.parentElement) {
        const ps = getComputedStyle(p);
        if (ps.outlineStyle !== "none" && parseFloat(ps.outlineWidth) >= 2)
          host = p;
      }
      const rect = el.getBoundingClientRect();
      return {
        id: el.id,
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || el.getAttribute("aria-label") || "")
          .trim()
          .slice(0, 30),
        ring: ring || Boolean(host),
        key: el.outerHTML.slice(0, 80),
        visible: rect.width > 0 && rect.height > 0,
      };
    });
    if (!info) continue;
    if (seen.has(info.key)) break;
    seen.add(info.key);
    if (info.visible && !info.ring) {
      fail(where, `no visible focus ring on <${info.tag}> "${info.text}"`);
    }
  }
}

for (const vp of viewports) {
  for (const scheme of schemes) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      colorScheme: scheme,
      hasTouch: vp.mobile,
      isMobile: vp.mobile,
    });
    const page = await context.newPage();
    for (const path of paths) {
      const where = `${path} ${scheme} ${vp.name}`;
      const response = await page.goto(new URL(path, baseUrl).toString(), {
        waitUntil: "networkidle",
      });
      if (
        !response ||
        (response.status() >= 400 &&
          !path.includes("nope") &&
          !path.includes("not-exist"))
      ) {
        fail(where, `HTTP ${response?.status()}`);
        continue;
      }

      await axe(page, where);

      // Scrolled to the end: the scroll-to-top button and the footer.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(300);
      await axe(page, `${where} scrolled`);
      await page.evaluate(() => window.scrollTo(0, 0));

      const dupes = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
        return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
      });
      if (dupes.length) fail(where, `duplicate ids: ${dupes.join(", ")}`);

      const lang = await page.evaluate(() => document.documentElement.lang);
      if (!lang) fail(where, "missing html lang");

      // Skip link: first tab stop, then moves focus to main.
      if (scheme === "light") {
        await page.keyboard.press("Tab");
        const first = await page.evaluate(() =>
          document.activeElement?.textContent?.trim(),
        );
        if (first !== "Skip to content")
          fail(where, `first tab stop is "${first}"`);
        else {
          await page.keyboard.press("Enter");
          const inMain = await page.evaluate(
            () => document.activeElement?.id === "main",
          );
          if (!inMain) fail(where, "skip link did not focus #main");
        }
        await page.goto(new URL(path, baseUrl).toString(), {
          waitUntil: "networkidle",
        });
        await checkFocus(page, where);
      }

      // Search dialog open.
      if (
        path === "/" ||
        path === "/work" ||
        path.includes("nope") ||
        path.includes("not-exist")
      ) {
        const trigger = page
          .locator("header")
          .getByRole("button", { name: "Search" });
        await trigger.click();
        await page
          .getByRole("dialog", { name: "Search" })
          .waitFor({ state: "visible" });
        await page.waitForTimeout(400);
        await axe(page, `${where} search-open`);
        await page
          .getByRole("dialog", { name: "Search" })
          .getByRole("searchbox")
          .fill("react");
        await page.waitForTimeout(900);
        await axe(page, `${where} search-results`);
      }
    }
    await context.close();
  }
}

// 320px reflow: axe plus no sideways scroll ----------------------------------
{
  const context = await browser.newContext({
    viewport: { width: 320, height: 640 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  for (const path of [
    "/",
    "/work",
    "/work/fa-harmony",
    "/experience",
    "/contact",
  ]) {
    const where = `${path} light 320`;
    await page.goto(new URL(path, baseUrl).toString(), {
      waitUntil: "networkidle",
    });
    await axe(page, where);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    if (overflow > 0) fail(where, `scrolls sideways by ${overflow}px`);
  }
  await context.close();
}

// Keyboard: Ctrl+K, focus trap, Escape, focus return ------------------------
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const where = "keyboard search";
  await page.goto(new URL("/work", baseUrl).toString(), {
    waitUntil: "networkidle",
  });
  await page.locator("header").getByRole("button", { name: "Search" }).focus();
  await page.keyboard.press("Control+K");
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog
    .waitFor({ state: "visible", timeout: 5000 })
    .catch(() => fail(where, "Ctrl+K did not open the dialog"));
  if (
    (await page.evaluate(() => document.activeElement?.id)) !== "search-input"
  ) {
    fail(where, "focus did not move to the search field");
  }
  await page.waitForTimeout(800);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() =>
      Boolean(document.activeElement?.closest("dialog")),
    );
    if (!inside) {
      fail(where, `Tab ${i + 1} left the dialog`);
      break;
    }
  }
  await page.keyboard.press("Escape");
  await dialog
    .waitFor({ state: "hidden", timeout: 3000 })
    .catch(() => fail(where, "Escape did not close the dialog"));
  const back = await page.evaluate(
    () => document.activeElement?.closest("button")?.textContent ?? "",
  );
  if (!/Search/.test(back))
    fail(where, `focus did not return to the trigger ("${back}")`);
  await context.close();
}

// Reduced motion: nothing keeps animating ------------------------------------
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const where = "reduced motion";
  await page.goto(new URL("/", baseUrl).toString(), {
    waitUntil: "networkidle",
  });
  await page.locator("header").getByRole("button", { name: "Search" }).click();
  await page
    .getByRole("dialog", { name: "Search" })
    .waitFor({ state: "visible" });
  const long = await page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => ({
        name: a.animationName ?? a.transitionProperty,
        d: a.effect.getComputedTiming().duration,
      }))
      .filter((a) => Number(a.d) > 1),
  );
  if (long.length) fail(where, `animations still run: ${JSON.stringify(long)}`);
  const behavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  if (behavior !== "auto") fail(where, `scroll-behavior is ${behavior}`);
  await context.close();
}

await browser.close();
console.log(`\n${scans} axe scans, ${failures.length} findings`);
process.exit(failures.length ? 1 : 0);
