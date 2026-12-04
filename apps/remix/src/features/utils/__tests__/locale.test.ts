import { describe, expect, test } from "vite-plus/test";

import { DEFAULT_LOCALE } from "@gs/constants";

import { sanitizeLocale, withSafeLocale } from "../locale";

describe.concurrent("sanitizeLocale", () => {
  test("falls back to en-GB for wildcard locale", () => {
    expect(sanitizeLocale("*")).toBe(DEFAULT_LOCALE);
    expect(sanitizeLocale("*")).toBe("en-GB");
  });

  test("falls back to en-GB for empty locale", () => {
    expect(sanitizeLocale("")).toBe("en-GB");
  });

  test("falls back to en-GB for invalid locale", () => {
    expect(sanitizeLocale("xx-invalid!!")).toBe("en-GB");
  });

  test("falls back to en-GB for undefined or null locale", () => {
    expect(sanitizeLocale(undefined)).toBe("en-GB");
    expect(sanitizeLocale(null)).toBe("en-GB");
  });

  test("keeps a valid locale", () => {
    expect(sanitizeLocale("fi-FI")).toBe("fi-FI");
  });

  test("uses the first language range of an Accept-Language header", () => {
    expect(sanitizeLocale("fi-FI;q=0.9,en;q=0.8")).toBe("fi-FI");
  });

  test("canonicalises the casing of a valid locale", () => {
    expect(sanitizeLocale("FI-fi")).toBe("fi-FI");
  });

  test("uses a custom fallback when provided", () => {
    expect(sanitizeLocale("*", "fi-FI")).toBe("fi-FI");
  });
});

describe.concurrent("withSafeLocale", () => {
  test("passes the sanitized locale to the formatter", () => {
    expect(withSafeLocale("*", (locale) => locale)).toBe("en-GB");
    expect(withSafeLocale("fi-FI", (locale) => locale)).toBe("fi-FI");
  });

  test("retries with the default locale when the formatter throws", () => {
    const result = withSafeLocale("fi-FI", (locale) => {
      if (locale !== "en-GB") {
        throw new RangeError("Incorrect locale information provided");
      }
      return "ok";
    });

    expect(result).toBe("ok");
  });
});
