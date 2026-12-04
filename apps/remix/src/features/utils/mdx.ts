import { type ReactNode, isValidElement } from "react";

import { DEFAULT_TOC_MAX_LEVEL } from "@gs/constants";
import { type TocItem } from "@gs/ui/TableOfContent/types";
import { toKebabCase } from "@gs/utils/format";

/**
 * Recursively collects the plain text of React children, skipping non-text
 * nodes (e.g. components with no children) instead of stringifying them.
 */
export function getTextContent(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return (node as ReactNode[]).map((child) => getTextContent(child)).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }

  return "";
}

export function generateHeadingId(children: ReactNode): string {
  return toKebabCase(getTextContent(children))
    .replace(/[^\p{L}\p{N}\s-]+/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function transformContentToMdx(content?: string): string | undefined {
  if (!content) return undefined;

  try {
    return content.startsWith('"') ? (JSON.parse(content) as string) : content;
  } catch {
    return content;
  }
}

export function extractTocFromMdx(
  mdx?: string,
  maxLevel: number = DEFAULT_TOC_MAX_LEVEL,
): TocItem[] {
  const headings = mdx?.match(/#+.+/g) || [];

  return headings
    .map(mapHeadingTextToTocItem)
    .filter((h, i) => (i > 0 ? h.level > 1 : true) && h.level <= maxLevel);
}

function mapHeadingTextToTocItem(heading: string): TocItem {
  const text = heading.split("# ")[1];

  return {
    text: heading.split("# ")[1],
    level: heading.split(" ")[0].length,
    id: generateHeadingId(text),
    children: [],
  };
}
