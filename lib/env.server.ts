import "server-only";

import { z } from "zod";
import { formatIssues } from "./env";

/**
 * Server-only environment.
 *
 * The `server-only` import above is the enforcement mechanism: if any client
 * component or browser-reachable module imports this file, the build fails
 * with a hard error rather than silently shipping the service-role key to the
 * browser. Do not remove it, and do not re-export anything from here through a
 * module that client code imports.
 */
const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(1, "SUPABASE_SERVICE_ROLE_KEY is required"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

/**
 * Read lazily rather than at module load. Nothing in Stage 0 uses the
 * service-role key at request time, and eager validation would break `next
 * build` on machines that only have the public keys configured.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverEnvSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid server environment. Check .env.local against .env.example.\n${formatIssues(parsed.error)}`,
    );
  }

  cached = parsed.data;
  return cached;
}
