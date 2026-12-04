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

export const contrastPairs: ContrastPair[] = [
  text("Body text on canvas", "--color-text", "--color-canvas"),
  text("Body text on surface", "--color-text", "--color-surface"),
  text("Muted text on canvas", "--color-text-muted", "--color-canvas"),
  text("Muted text on surface", "--color-text-muted", "--color-surface"),
  text("Muted text on surface-2", "--color-text-muted", "--color-surface-2"),
  text("Subtle text on canvas", "--color-text-subtle", "--color-canvas"),
  text("Subtle text on surface", "--color-text-subtle", "--color-surface"),
  text("Subtle text on surface-2", "--color-text-subtle", "--color-surface-2"),
  text("Text on surface-3 (hover)", "--color-text", "--color-surface-3"),
  text("Link / accent text on canvas", "--color-accent", "--color-canvas"),
  text("Link / accent text on surface", "--color-accent", "--color-surface"),
  text("Link hover on canvas", "--color-accent-strong", "--color-canvas"),
  text("Text on accent button", "--color-on-accent", "--color-accent-solid"),
  text("Danger text on canvas", "--color-danger", "--color-canvas"),
  text("Danger text on surface", "--color-danger", "--color-surface"),
  text("Text on danger button", "--color-on-danger", "--color-danger-solid"),
  text("Success text on canvas", "--color-success", "--color-canvas"),
  text("Text on success fill", "--color-on-success", "--color-success-solid"),
  ...(["blue", "purple", "green", "orange", "red"] as const).map((hue) =>
    text(`Tag text (${hue})`, `--color-tag-${hue}-fg`, `--color-tag-${hue}-bg`),
  ),
  ui("Focus ring on canvas", "--color-focus", "--color-canvas"),
  ui("Focus ring on surface", "--color-focus", "--color-surface"),
  ui("Input border on canvas", "--color-line-strong", "--color-canvas"),
  ui("Input border on surface", "--color-line-strong", "--color-surface"),
  ui("Accent control on canvas", "--color-accent-solid", "--color-canvas"),
];

export interface ContrastResult extends ContrastPair {
  scheme: Scheme;
  ratio: number;
  pass: boolean;
}

export function checkContrast(tokens = readTokens()): ContrastResult[] {
  return (["light", "dark"] as const).flatMap((scheme) =>
    contrastPairs.map((pair) => {
      const ratio = contrastRatio(
        resolveColor(tokens, pair.foreground, scheme),
        resolveColor(tokens, pair.background, scheme),
      );

      return { ...pair, scheme, ratio, pass: ratio >= pair.min };
    }),
  );
}
