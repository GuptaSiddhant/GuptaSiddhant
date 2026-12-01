import { z } from "zod";

/** Empty strings (e.g. unset Vercel variables) are treated as not set. */
const optionalString = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined);

/** When set, the site reads and writes content from Turso instead of Firestore. */
export const TURSO_DATABASE_URL = optionalString;
export const TURSO_AUTH_TOKEN = optionalString;

/** When the R2 credentials are set, files come from R2 instead of Firebase Storage. */
export const R2_ACCOUNT_ID = optionalString;
export const R2_ACCESS_KEY_ID = optionalString;
export const R2_SECRET_ACCESS_KEY = optionalString;
export const R2_BUCKET = optionalString;
/** Public base URL of the bucket; if set, used instead of presigned URLs. */
export const R2_PUBLIC_URL = optionalString;
