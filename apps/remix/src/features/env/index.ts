import { parseEnv, z } from "znv";

import { FIREBASE_API_KEY, FIREBASE_SERVICE_ACCOUNT_KEY } from "./firebase.env";
import {
  R2_ACCESS_KEY_ID,
  R2_ACCOUNT_ID,
  R2_BUCKET,
  R2_PUBLIC_URL,
  R2_SECRET_ACCESS_KEY,
  TURSO_AUTH_TOKEN,
  TURSO_DATABASE_URL,
} from "./turso.env";
import {
  UPSTASH_REDIS_REST_TOKEN,
  UPSTASH_REDIS_REST_URL,
} from "./upstash.env";

// znv is CommonJS and checks `instanceof z.ZodType`, which fails when the app
// loads zod as ESM (dual package hazard in the ESM server build). Passing the
// schemas as `{ schema }` specs avoids that check.
const parsedEnv = parseEnv(process.env, {
  FIREBASE_API_KEY: { schema: FIREBASE_API_KEY },
  FIREBASE_SERVICE_ACCOUNT_KEY: { schema: FIREBASE_SERVICE_ACCOUNT_KEY },

  UPSTASH_REDIS_REST_TOKEN: { schema: UPSTASH_REDIS_REST_TOKEN },
  UPSTASH_REDIS_REST_URL: { schema: UPSTASH_REDIS_REST_URL },

  // Optional: when TURSO_DATABASE_URL is set, content comes from Turso
  // (otherwise Firestore). When the R2_* credentials are set, files come from
  // R2 (otherwise Firebase Storage).
  TURSO_DATABASE_URL: { schema: TURSO_DATABASE_URL },
  TURSO_AUTH_TOKEN: { schema: TURSO_AUTH_TOKEN },
  R2_ACCOUNT_ID: { schema: R2_ACCOUNT_ID },
  R2_ACCESS_KEY_ID: { schema: R2_ACCESS_KEY_ID },
  R2_SECRET_ACCESS_KEY: { schema: R2_SECRET_ACCESS_KEY },
  R2_BUCKET: { schema: R2_BUCKET },
  R2_PUBLIC_URL: { schema: R2_PUBLIC_URL },

  CACHE_TTL: { schema: z.number().optional() },
  SESSION_SECRET: { schema: z.string().min(1) },
});

export default parsedEnv;
