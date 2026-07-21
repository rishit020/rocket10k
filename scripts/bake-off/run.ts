/**
 * Brief × model matrix runner (docs/stages/stage-0.md §0.1, §0.4).
 *
 * Resumable: reads the existing log and skips work already done, so an
 * interrupted run continues rather than restarting — and, more importantly,
 * never pays twice for the same attempt.
 *
 * Usage:
 *   npm run bake-off -- --dry-run       # plan + projected spend, no calls
 *   npm run bake-off                    # fixtures (MOCK_MODE defaults on)
 *   MOCK_MODE=0 npm run bake-off        # REAL CALLS, REAL MONEY
 *   npm run bake-off -- --brief=dish-reveal --model=kling-3
 *   npm run bake-off -- --probes        # the four failure probes
 */

import { BRIEFS, FAILURE_PROBES, type Brief } from "./briefs.js";
import {
  CLIP_SECONDS,
  KEYFRAME_MODELS,
  MAX_ATTEMPTS,
  VIDEO_MODELS,
  unverifiedModels,
  type ModelConfig,
} from "./models.js";
import {
  appendAttempt,
  attemptCount,
  isAccepted,
  readLog,
  type Attempt,
} from "./log.js";
import { isMockMode, providerFor } from "./providers.js";

type Args = {
  dryRun: boolean;
  probes: boolean;
  brief?: string;
  model?: string;
};

function parseArgs(argv: readonly string[]): Args {
  const get = (k: string) =>
    argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
  return {
    dryRun: argv.includes("--dry-run"),
    probes: argv.includes("--probes"),
    brief: get("brief"),
    model: get("model"),
  };
}

type PlannedUnit = { brief: Brief; model: ModelConfig; remaining: number };

function planWork(
  briefs: readonly Brief[],
  models: readonly ModelConfig[],
  attempts: readonly Attempt[],
): PlannedUnit[] {
  const plan: PlannedUnit[] = [];

  for (const brief of briefs) {
    for (const model of models) {
      // Face test C is the lip-sync verdict; only lip-sync-capable models
      // can answer it, and charging the others to fail is pure waste.
      if (brief.faceTest === "C" && model.phase === "video" && !model.lipSync) {
        continue;
      }
      if (isAccepted(attempts, brief.id, model.id)) continue;

      const done = attemptCount(attempts, brief.id, model.id, model.phase);
      const remaining = MAX_ATTEMPTS - done;
      if (remaining > 0) plan.push({ brief, model, remaining });
    }
  }

  return plan;
}

function projectedSpendCents(plan: readonly PlannedUnit[]): number {
  return plan.reduce(
    (sum, u) =>
      sum + u.remaining * u.model.estimatedCentsPerSecond * CLIP_SECONDS,
    0,
  );
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const mock = isMockMode();

  const briefs = (args.probes ? FAILURE_PROBES : BRIEFS).filter(
    (b) => !args.brief || b.id === args.brief,
  );
  const models = [...KEYFRAME_MODELS, ...VIDEO_MODELS].filter(
    (m) => !args.model || m.id === args.model,
  );

  if (briefs.length === 0)
    throw new Error(`No brief matched --brief=${args.brief}`);
  if (models.length === 0)
    throw new Error(`No model matched --model=${args.model}`);

  const { attempts, skipped } = readLog();
  if (skipped > 0) {
    console.warn(`⚠ ${skipped} unparseable log line(s) skipped.`);
  }

  const plan = planWork(briefs, models, attempts);
  const projected = projectedSpendCents(plan);

  console.log(
    `\nBake-off — ${mock ? "FIXTURE MODE (no spend)" : "*** REAL CALLS ***"}`,
  );
  console.log(`  briefs:          ${briefs.length}`);
  console.log(`  models:          ${models.length}`);
  console.log(`  already logged:  ${attempts.length} attempt(s)`);
  console.log(`  units to run:    ${plan.length}`);
  console.log(
    `  projected spend: $${(projected / 100).toFixed(2)}${mock ? " (n/a — fixtures)" : ""}`,
  );

  const unverified = unverifiedModels();
  if (!mock && unverified.length > 0) {
    console.error(
      [
        "",
        "REFUSING TO RUN.",
        "",
        `${unverified.length} model(s) still carry placeholder rates:`,
        ...unverified.map((m) => `  - ${m.label}`),
        "",
        "The projected spend above is therefore meaningless, and a real run",
        "could cost far more than budgeted. Set real rates and verifiedAt in",
        "scripts/bake-off/models.ts first.",
      ].join("\n"),
    );
    process.exitCode = 1;
    return;
  }

  if (args.dryRun) {
    console.log("\n--dry-run: nothing executed.\n");
    for (const u of plan) {
      console.log(
        `  ${u.brief.id.padEnd(22)} ${u.model.id.padEnd(18)} ×${u.remaining}`,
      );
    }
    return;
  }

  let ran = 0;
  let failed = 0;

  for (const unit of plan) {
    const provider = providerFor(unit.model);
    const done = attemptCount(
      attempts,
      unit.brief.id,
      unit.model.id,
      unit.model.phase,
    );

    for (let i = 1; i <= unit.remaining; i += 1) {
      const attemptNo = done + i;
      const label = `${unit.brief.id} / ${unit.model.id} / attempt ${attemptNo}`;

      try {
        const started = Date.now();
        const result = await provider.generate({
          model: unit.model,
          briefId: unit.brief.id,
          instruction: unit.brief.instruction,
          sourcePhoto: unit.brief.sourcePhoto,
          seconds: CLIP_SECONDS,
        });

        const estimated = unit.model.estimatedCentsPerSecond * CLIP_SECONDS;
        appendAttempt({
          briefId: unit.brief.id,
          model: unit.model.id,
          attempt: attemptNo,
          phase: unit.model.phase,
          seconds: CLIP_SECONDS,
          costCents: result.actualCostCents ?? estimated,
          costMeasured: result.actualCostCents !== null,
          latencyMs: result.latencyMs || Date.now() - started,
          outputUrl: result.outputUrl,
          accepted: null, // graded later, blind, by score.ts
          notes: result.notes,
          mock: result.mock,
          createdAt: new Date().toISOString(),
        });

        ran += 1;
        console.log(`  ✓ ${label}`);
      } catch (error) {
        failed += 1;
        const message = error instanceof Error ? error.message : String(error);
        console.error(`  ✗ ${label}\n    ${message.split("\n")[0]}`);
        // One provider being down should not abandon the rest of the matrix;
        // the run is resumable, so a failed unit is simply retried next time.
        break;
      }
    }
  }

  console.log(`\nDone. ${ran} attempt(s) logged, ${failed} unit(s) errored.`);
  console.log("Next: npm run bake-off:score\n");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
