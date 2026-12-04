/**
 * Prints the WCAG contrast ratio of every key colour pair in both themes
 * (Markdown table) and exits 1 if any pair is below its AA minimum.
 *
 *   pnpm --filter gs-remix contrast
 */
import { checkContrast } from "../src/features/theme/contrast.ts";

const results = checkContrast();
const names = [...new Set(results.map((r) => r.name))];

console.log("| Pair | Min | Light | Dark |");
console.log("| --- | --- | --- | --- |");
for (const name of names) {
  const [light, dark] = (["light", "dark"] as const).map((scheme) =>
    results.find((r) => r.name === name && r.scheme === scheme)!,
  );
  const cell = (r: typeof light) =>
    `${r.ratio.toFixed(2)}${r.pass ? "" : " FAIL"}`;
  console.log(`| ${name} | ${light.min} | ${cell(light)} | ${cell(dark)} |`);
}

const failed = results.filter((r) => !r.pass);
if (failed.length > 0) {
  console.error(`\n${failed.length} pair(s) below AA`);
  process.exit(1);
}
