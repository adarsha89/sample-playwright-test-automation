import 'dotenv/config';
import { z } from 'zod';

/**
 * Typed, validated environment accessor.
 *
 * All environment variable reads for the framework go through this module.
 * Nothing else in the codebase should read `process.env.X` directly
 * (framework-guidelines principle c).
 *
 * Parsing happens once at import time; if a required variable is missing or
 * malformed, this throws immediately with a clear message instead of
 * failing deep inside a test.
 */
const envSchema = z.object({
  /** The ShopFlow store under test, e.g. `http://127.0.0.1:8000`. */
  BASE_URL: z.string().url(),
  /** The seeded ShopFlow user the login flow signs in as. */
  SHOPFLOW_USERNAME: z.string().min(1).default('standard_user'),
  /** The seeded demo password (ShopFlow's SHOPFLOW_DEMO_PASSWORD). Never committed. */
  SHOPFLOW_PASSWORD: z.string().min(1),
  /** Optional: only API tests and fixtures need these three, through `requireEnv`. */
  API_BASE_URL: z.string().url().optional(),
  API_AUTH_USERNAME: z.string().min(1).optional(),
  API_AUTH_PASSWORD: z.string().min(1).optional(),
  MUTATION_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`).join('\n');
    throw new Error(`Invalid or missing environment variables. Check your .env file against .env.example:\n${issues}`);
  }

  return parsed.data;
}

export const env: Env = loadEnv();

/**
 * Reads a variable that is optional for the suite but required by the caller
 * (e.g. the API layer), failing with its name instead of an `undefined` later.
 */
export function requireEnv<K extends keyof Env>(name: K): NonNullable<Env[K]> {
  const value = env[name];
  if (value === undefined || value === null) {
    throw new Error(`Environment variable ${name} is required here. Set it in your .env file (see .env.example).`);
  }
  return value;
}

/**
 * True under `--debug` / `PWDEBUG` (mirrors playwright-core's `debugMode()`:
 * any value except `'0'` / `'false'` enables it). The shared-browser fixture
 * uses it to fall back to a per-worker browser so the Inspector works.
 */
export function isPlaywrightDebugMode(): boolean {
  const value = process.env.PWDEBUG;
  return value !== undefined && value !== '' && value !== '0' && value !== 'false';
}
