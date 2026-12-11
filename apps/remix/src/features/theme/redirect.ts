/**
 * Where to send the visitor after the no-JavaScript theme form posts. Only a
 * path on this site is allowed: `//host` and `/\host` are protocol-relative
 * and would be an open redirect.
 */
export function getSafeRedirectPath(value?: string | null): string {
  if (!value || !value.startsWith("/")) return "/";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (/[\u0000-\u001f]/.test(value)) return "/";

  return value;
}
