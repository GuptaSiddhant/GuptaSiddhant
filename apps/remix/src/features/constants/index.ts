// Time
export const ONE_DAY_IN_S = 60 * 60 * 24;
export const ONE_DAY_IN_MS = 1_000 * ONE_DAY_IN_S;
export const ONE_HOUR_IN_MS = 60 * 60 * 1000;
export const ONE_MIN_IN_MS = 60 * 1000;

// CSS
export const CSS_VAR_HEADER_HEIGHT = "--header-height";

// Defaults
export const DEFAULT_TOC_MAX_LEVEL = 4;
export const DEFAULT_SCROLL_OFFSET = 500;
export const __IS_SERVER_WIN__ = typeof window === "undefined";

export const DEFAULT_LOCALE = "en-GB";

// Google
export const GCP_PROJECT_ID = "guptasiddhant-com";

export * from "./logs-constants";

//
export const AUTHOR_NAME = "Siddhant Gupta";
export const AUTHOR_SHORT_NAME = "GS";

// Positioning (spec 1.1 and 5.1). The role is used everywhere: site title,
// meta description, JSON-LD `jobTitle`, hero, footer.
export const SITE_ROLE = "Senior Software Engineer & Architect";
export const SITE_TITLE = `${AUTHOR_NAME} — ${SITE_ROLE}`;
// TODO(owner): confirm. "10+ years" and the focus areas are the spec's draft.
export const SITE_DESCRIPTION = `${AUTHOR_NAME} is a Senior Software Engineer and Architect in Helsinki with 10+ years of experience in full-stack web, technical architecture and AI workflows in production.`;
