/**
 * The attempt log — append-only JSONL, one line per attempt
 * (docs/stages/stage-0.md §0.1).
 *
 * JSONL rather than a single JSON array on purpose: a run can be interrupted
 * (rate limit, crash, Ctrl-C) without corrupting what came before, and it is
 * what makes the runner resumable. A half-written array is unparseable; a
 * half-written JSONL file just has one bad final line.
 */

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";
import { z } from "zod";

export const LOG_PATH = join(import.meta.dirname, "log.jsonl");

/**
 * Fixed failure taxonomy (§0.4). These strings seed `hard_limits` rows, so the
 * enum is a contract — renaming a member orphans every historical attempt that
 * used the old name.
 */
export const FAILURE_TYPES = [
  "warp",
  "extra-limbs",
  "text-garbled",
  "physics",
  "identity-drift",
  "flicker",
  "motion-dead",
  "other",
] as const;

export const FailureType = z.enum(FAILURE_TYPES);
export type FailureTypeT = z.infer<typeof FailureType>;

export const AttemptSchema = z.object({
  briefId: z.string(),
  model: z.string(),
  attempt: z.number().int().min(1),
  phase: z.enum(["keyframe", "video"]),
  seconds: z.number().nonnegative(),
  costCents: z.number().nonnegative(),
  /** True when the provider reported the cost; false when it was estimated. */
  costMeasured: z.boolean().default(false),
  latencyMs: z.number().nonnegative(),
  outputUrl: z.string(),
  /**
   * null until graded. Set by score.ts, never by the runner — the runner has
   * no opinion on quality, and letting it guess would bias the blind grade.
   */
  accepted: z.boolean().nullable(),
  failureType: FailureType.optional(),
  notes: z.string().optional(),
  /** Set when the attempt came from the fixture provider, not a real API. */
  mock: z.boolean().default(false),
  createdAt: z.string(),
});

export type Attempt = z.infer<typeof AttemptSchema>;

/** Stable identity of one attempt — used for resume and for blind grading. */
export function attemptKey(
  a: Pick<Attempt, "briefId" | "model" | "attempt" | "phase">,
): string {
  return `${a.briefId}::${a.model}::${a.phase}::${a.attempt}`;
}

export function appendAttempt(a: Attempt, path: string = LOG_PATH): void {
  const parsed = AttemptSchema.parse(a);
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, `${JSON.stringify(parsed)}\n`, "utf8");
}

/**
 * Reads the log, skipping unparseable lines rather than throwing.
 *
 * A truncated final line is the normal result of an interrupted run — the
 * whole reason the log is JSONL. Refusing to read the other 200 good attempts
 * because of it would make resume useless. Bad lines are returned so the caller
 * can surface them instead of hiding a real corruption.
 */
export function readLog(path: string = LOG_PATH): {
  attempts: Attempt[];
  skipped: number;
} {
  if (!existsSync(path)) return { attempts: [], skipped: 0 };

  const attempts: Attempt[] = [];
  let skipped = 0;

  for (const line of readFileSync(path, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      attempts.push(AttemptSchema.parse(JSON.parse(line)));
    } catch {
      skipped += 1;
    }
  }

  return { attempts, skipped };
}

/** How many attempts already exist for a brief × model × phase. */
export function attemptCount(
  attempts: readonly Attempt[],
  briefId: string,
  model: string,
  phase: "keyframe" | "video",
): number {
  return attempts.filter(
    (a) => a.briefId === briefId && a.model === model && a.phase === phase,
  ).length;
}

/** True once any attempt for this pair has been graded accepted. */
export function isAccepted(
  attempts: readonly Attempt[],
  briefId: string,
  model: string,
): boolean {
  return attempts.some(
    (a) => a.briefId === briefId && a.model === model && a.accepted === true,
  );
}
