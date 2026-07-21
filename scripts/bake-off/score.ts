/**
 * Blind grading (docs/stages/stage-0.md §0.4).
 *
 * WHY BLIND
 *
 * You will have a favourite model before you start grading. Seeing "Veo 3.1"
 * above a clip is enough to nudge a 3 into a 4, and the whole point of the
 * bake-off is to replace opinion with numbers. So model names are hidden until
 * every grade is recorded.
 *
 * The bar is not "is this impressive". It is §0.4's: **would a founder show
 * this to a paying business?** Anything less is not accepted.
 *
 * Usage:
 *   npm run bake-off:score              # grade everything ungraded
 *   npm run bake-off:score -- --review  # re-grade, names visible
 */

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { FAILURE_TYPES, attemptKey, readLog } from "./log.js";
import { getBrief } from "./briefs.js";

const SCORES_PATH = join(import.meta.dirname, "scores.json");

export const ScoreSchema = z.object({
  key: z.string(),
  /** 1–5. "Would you show it to a paying business?" is the 4 line. */
  grade: z.number().int().min(1).max(5),
  accepted: z.boolean(),
  failureType: z.enum(FAILURE_TYPES).optional(),
  notes: z.string().optional(),
  gradedAt: z.string(),
});
export type Score = z.infer<typeof ScoreSchema>;

export function readScores(path: string = SCORES_PATH): Record<string, Score> {
  if (!existsSync(path)) return {};
  const raw: unknown = JSON.parse(readFileSync(path, "utf8"));
  return z.record(z.string(), ScoreSchema).parse(raw);
}

function writeScores(
  scores: Record<string, Score>,
  path: string = SCORES_PATH,
): void {
  writeFileSync(path, `${JSON.stringify(scores, null, 2)}\n`, "utf8");
}

/**
 * Deterministic shuffle so a re-run presents the same order — otherwise a
 * resumed grading session reshuffles and you lose your place.
 */
export function shuffleStable<T>(items: readonly T[], seed: string): T[] {
  return [...items]
    .map((item, i) => ({
      item,
      k: `${seed}:${i}`
        .split("")
        .reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7),
    }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.item);
}

async function main(): Promise<void> {
  const review = process.argv.includes("--review");
  const { attempts } = readLog();

  if (attempts.length === 0) {
    console.log("No attempts logged yet. Run `npm run bake-off` first.");
    return;
  }

  const scores = readScores();
  const pending = attempts.filter((a) => review || !scores[attemptKey(a)]);

  if (pending.length === 0) {
    console.log(
      `All ${attempts.length} attempt(s) graded. Next: npm run bake-off:report`,
    );
    return;
  }

  const queue = shuffleStable(pending, "bake-off-v1");
  const rl = createInterface({ input: stdin, output: stdout });

  console.log(`\nGrading ${queue.length} attempt(s).`);
  console.log(
    review
      ? "REVIEW MODE — model names visible.\n"
      : "Model names hidden until you finish.\n",
  );
  console.log(
    "Scale: 1 unusable · 2 poor · 3 borderline · 4 would show a paying business · 5 excellent",
  );
  console.log("Enter s to skip, q to save and quit.\n");

  let graded = 0;

  try {
    for (const attempt of queue) {
      const brief = getBrief(attempt.briefId);
      const key = attemptKey(attempt);

      console.log("─".repeat(64));
      console.log(`Brief:  ${brief?.title ?? attempt.briefId}`);
      console.log(`Asked:  ${brief?.instruction ?? "—"}`);
      if (review) console.log(`Model:  ${attempt.model}`);
      console.log(`Output: ${attempt.outputUrl}`);
      if (attempt.mock)
        console.log("        (fixture — not a real generation)");

      const raw = (await rl.question("Grade 1-5 > ")).trim().toLowerCase();
      if (raw === "q") break;
      if (raw === "s" || raw === "") continue;

      const grade = Number(raw);
      if (!Number.isInteger(grade) || grade < 1 || grade > 5) {
        console.log("  not 1-5, skipping\n");
        continue;
      }

      let failureType: (typeof FAILURE_TYPES)[number] | undefined;
      if (grade <= 3) {
        console.log(`  failure type: ${FAILURE_TYPES.join(", ")}`);
        const ft = (await rl.question("  which? > ")).trim();
        const match = FAILURE_TYPES.find((t) => t === ft);
        failureType = match ?? "other";
      }

      const notes = (await rl.question("  notes (enter to skip) > ")).trim();

      scores[key] = ScoreSchema.parse({
        key,
        grade,
        // The §0.4 line: accepted means a founder would show it to a paying
        // business. That is grade >= 4, not "it mostly worked".
        accepted: grade >= 4,
        failureType,
        notes: notes || undefined,
        gradedAt: new Date().toISOString(),
      });

      graded += 1;
      writeScores(scores); // save every grade — never lose a session to a crash
      console.log("");
    }
  } finally {
    rl.close();
  }

  writeScores(scores);
  console.log(`\nSaved ${graded} grade(s) to scores.json.`);
  console.log("Next: npm run bake-off:report\n");
}

// Only run when executed directly, so tests can import the helpers above
// without launching an interactive prompt.
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
