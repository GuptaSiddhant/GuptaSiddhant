/**
 * WCAG contrast helpers and the list of colour pairs that must pass AA.
 * Reads the real tokens from `styles/tokens.css`, so the check can never
 * drift from what ships.
 */
import { readFileSync } from "node:fs";

export type Scheme = "light" | "dark";

export interface ContrastPair {
  name: string;
  foreground: string;
  background: string;
  /** 4.5 for text, 3 for UI components and large text. */
  min: 4.5 | 3;
}

const tokensPath = new URL("../styles/tokens.css", import.meta.url);

/** Reads `--name: value;` declarations into a map. */
export function readTokens(css = readFileSync(tokensPath, "utf8")) {
  const tokens = new Map<string, string>();
  for (const [, name, value] of css.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    tokens.set(name, value.replace(/\s+/g, " ").trim());
  }
  return tokens;
}

/** Resolves `var(--x)` and `light-dark(a, b)` to a concrete hex colour. */
export function resolveColor(
  tokens: Map<string, string>,
  name: string,
  scheme: Scheme,
): string {
  const lookup = (token: string): string => {
    const found = tokens.get(token);
    if (found === undefined) throw new Error(`Unknown token ${token}`);
    return found;
  };

  let value = lookup(name);
  for (let i = 0; i < 10; i++) {
    const varMatch = value.match(/^var\((--[\w-]+)\)$/);
    if (varMatch) {
      value = lookup(varMatch[1]);
      continue;
    }

    const pair = value.match(/^light-dark\((.+),(.+)\)$/);
    if (pair) {
      value = (scheme === "light" ? pair[1] : pair[2]).trim();
      continue;
    }

    if (/^#[0-9a-f]{3,8}$/i.test(value)) return value;
    throw new Error(`Cannot resolve ${name}: ${value}`);
  }

  throw new Error(`Too much nesting resolving ${name}`);
}

function channel(value: number) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));

  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return (hi + 0.05) / (lo + 0.05);
}

const text = (name: string, fg: string, bg: string): ContrastPair => ({
  name,
  foreground: fg,
  background: bg,
  min: 4.5,
});
const ui = (name: string, fg: string, bg: string): ContrastPair => ({
  name,
  foreground: fg,
  background: bg,
  min: 3,
});

/**
 * The pairs from docs/design/spec.md section 3.2. Text pairs need 4.5:1; focus
 * rings and control borders need 3:1 (WCAG 1.4.11, 2.4.13). Hairlines
 * (`--color-line`) are decorative and have no requirement.
 */
export const contrastPairs: ContrastPair[] = [
  text("Body text on page", "--color-text", "--color-canvas"),
  text("Body text on surface", "--color-text", "--color-surface"),
  text("Body text on sunken", "--color-text", "--color-sunken"),
  text("Muted text on page", "--color-text-muted", "--color-canvas"),
  text("Muted text on surface", "--color-text-muted", "--color-surface"),
  text("Muted text on sunken", "--color-text-muted", "--color-sunken"),
  text("Subtle text on page", "--color-text-subtle", "--color-canvas"),
  text("Subtle text on surface", "--color-text-subtle", "--color-surface"),
  text("Subtle text on sunken", "--color-text-subtle", "--color-sunken"),
  text("Link / accent on page", "--color-accent", "--color-canvas"),
  text("Link / accent on surface", "--color-accent", "--color-surface"),
  text("Link / accent on sunken", "--color-accent", "--color-sunken"),
  text(
    "Accent on accent-subtle (badge)",
    "--color-accent",
    "--color-accent-subtle",
  ),
  text("Link hover on page", "--color-accent-hover", "--color-canvas"),
  text("Link hover on surface", "--color-accent-hover", "--color-surface"),
  text("Primary button label", "--color-on-accent", "--color-accent"),
  text(
    "Primary button label (hover)",
    "--color-on-accent",
    "--color-accent-hover",
  ),
  text("Inverse text (page on text)", "--color-canvas", "--color-text"),
  text("Success text on page", "--color-success", "--color-canvas"),
  text("Success text on surface", "--color-success", "--color-surface"),
  text("Warning text on page", "--color-warning", "--color-canvas"),
  text("Warning text on surface", "--color-warning", "--color-surface"),
  text("Danger text on page", "--color-danger", "--color-canvas"),
  text("Danger text on surface", "--color-danger", "--color-surface"),
  text("Danger button label", "--color-on-danger", "--color-danger"),
  text("Code text", "--color-code-text", "--color-code-bg"),
  text("Code comment", "--color-code-comment", "--color-code-bg"),
  text("Code keyword", "--color-code-keyword", "--color-code-bg"),
  text("Code string", "--color-code-string", "--color-code-bg"),
  ui("Control border on page", "--color-line-strong", "--color-canvas"),
  ui("Control border on surface", "--color-line-strong", "--color-surface"),
  ui("Focus ring on page", "--color-focus", "--color-canvas"),
  ui("Focus ring on surface", "--color-focus", "--color-surface"),
  ui("Focus ring on sunken", "--color-focus", "--color-sunken"),
  ui("Focus ring on code", "--color-code-focus", "--color-code-bg"),
];

/**
 * The CTA band applies the dark token set to its subtree in both themes. Its
 * background is `--color-band` of the page theme; the foregrounds are the dark
 * values of the semantic tokens.
 */
export const bandPairs: (ContrastPair & { dark: boolean })[] = [
  {
    name: "Band text",
    foreground: "--color-text",
    background: "--color-band",
    min: 4.5,
    dark: true,
  },
  {
    name: "Band muted text",
    foreground: "--color-text-muted",
    background: "--color-band",
    min: 4.5,
    dark: true,
  },
  {
    name: "Band button fill / focus ring",
    foreground: "--color-accent",
    background: "--color-band",
    min: 3,
    dark: true,
  },
  {
    name: "Band secondary button border",
    foreground: "--color-line-strong",
    background: "--color-band",
    min: 3,
    dark: true,
  },
];

export interface ContrastResult extends ContrastPair {
  scheme: Scheme;
  ratio: number;
  pass: boolean;
}

export function checkContrast(tokens = readTokens()): ContrastResult[] {
  const band = (["light", "dark"] as const).flatMap((scheme) =>
    bandPairs.map((pair) => {
      // Foreground resolves in the dark set, background in the page theme.
      const ratio = contrastRatio(
        resolveColor(tokens, pair.foreground, "dark"),
        resolveColor(tokens, pair.background, scheme),
      );

      return { ...pair, scheme, ratio, pass: ratio >= pair.min };
    }),
  );

  const results = (["light", "dark"] as const).flatMap((scheme) =>
    contrastPairs.map((pair) => {
      const ratio = contrastRatio(
        resolveColor(tokens, pair.foreground, scheme),
        resolveColor(tokens, pair.background, scheme),
      );

      return { ...pair, scheme, ratio, pass: ratio >= pair.min };
    }),
  );

  return [...results, ...band];
}
