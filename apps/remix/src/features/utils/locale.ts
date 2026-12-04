import { DEFAULT_LOCALE } from "@gs/constants";

/**
 * Turns an untrusted locale value (e.g. the raw `Accept-Language` header) into
 * a BCP 47 tag that `Intl` accepts. Handles `*`, empty, invalid and missing
 * values by returning `fallback` (defaults to `DEFAULT_LOCALE`).
 */
export function sanitizeLocale(
  value?: string | null,
  fallback: string = DEFAULT_LOCALE,
): string {
  try {
    // "fi-FI;q=0.9,en;q=0.8" -> "fi-FI"
    const primary = (value ?? "").split(",")[0].split(";")[0].trim();
    if (!primary || primary === "*") {
      return fallback;
    }

    const [canonical] = Intl.getCanonicalLocales(primary);
    if (
      !canonical ||
      Intl.DateTimeFormat.supportedLocalesOf([canonical]).length === 0
    ) {
      return fallback;
    }

    return canonical;
  } catch {
    return fallback;
  }
}

/**
 * Runs an `Intl` / `toLocale*String` call with a sanitized locale, retrying
 * with the default locale if the runtime still throws.
 */
export function withSafeLocale<T>(
  locale: string | null | undefined,
  format: (locale: string) => T,
): T {
  const safeLocale = sanitizeLocale(locale);
  try {
    return format(safeLocale);
  } catch {
    return format(DEFAULT_LOCALE);
  }
}
