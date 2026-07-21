/**
 * Provider adapters for the bake-off.
 *
 * WHY A FIXTURE PROVIDER EXISTS AT STAGE 0
 *
 * No video provider offers a free sandbox — every Kling/Veo/Wan call bills
 * (CLAUDE.md, "Mock layer is mandatory"). Without a fake provider the only way
 * to test the runner, the resume logic, the blind scorer, and the report
 * generator would be to spend real money on every bug.
 *
 * So the harness is developed and verified end-to-end against fixtures, and the
 * real adapters are swapped in once — when the run is for real. `MOCK_MODE=1`
 * (the default) picks fixtures; you must explicitly opt into spending.
 *
 * This mirrors the `lib/models` FixtureProvider that Stage 3 requires, so the
 * pattern is established here rather than invented twice.
 */

import { createHash } from "node:crypto";
import type { ModelConfig } from "./models.js";

export type GenerateArgs = {
  model: ModelConfig;
  briefId: string;
  instruction: string;
  /** Path or URL of the source photo. */
  sourcePhoto: string;
  seconds: number;
};

export type GenerateResult = {
  outputUrl: string;
  latencyMs: number;
  /** Provider-reported cost. null when the provider does not return one. */
  actualCostCents: number | null;
  mock: boolean;
  notes?: string;
};

export interface ModelProvider {
  readonly name: string;
  generate(args: GenerateArgs): Promise<GenerateResult>;
}

/** Deterministic pseudo-random in [0,1) from a string — same key, same result. */
function seededUnit(key: string): number {
  const hash = createHash("sha256").update(key).digest();
  return hash.readUInt32BE(0) / 0xffffffff;
}

/**
 * Fixture provider. Returns plausible-looking results without any network call
 * or spend.
 *
 * Deterministic by (model, brief, attempt) so a resumed run reproduces the same
 * outputs — a random fixture would make resume untestable.
 *
 * It also deliberately fails some attempts. A fixture that always succeeds
 * would never exercise the retry path, and the retry path is where the
 * attempts-to-accept number comes from — the single most important input to the
 * COGS table.
 */
export class FixtureProvider implements ModelProvider {
  readonly name = "fixture";

  async generate(args: GenerateArgs): Promise<GenerateResult> {
    const key = `${args.model.id}:${args.briefId}`;
    const roll = seededUnit(key);

    // Face tests and the known-hard probes fail more often, so the fixture
    // report resembles the shape of a real one.
    const hard =
      args.briefId.startsWith("probe-") ||
      args.briefId === "talking-head" ||
      args.briefId === "walking-person";
    const failRate = hard ? 0.6 : 0.25;

    const latencyMs = Math.round(4000 + seededUnit(`${key}:lat`) * 26000);

    return {
      outputUrl: `fixture://${args.model.id}/${args.briefId}.mp4`,
      latencyMs,
      actualCostCents: null,
      mock: true,
      notes:
        roll < failRate
          ? "FIXTURE: synthetic failure — exercises the retry path"
          : "FIXTURE: synthetic success",
    };
  }
}

/**
 * Real fal adapter. Intentionally unimplemented.
 *
 * Writing this against a guessed request/response shape would produce code that
 * looks finished, typechecks, and fails on first contact with the API — after
 * billing for the call. It gets written when there is a key to test it with,
 * against the current fal docs, and it must report `actualCostCents` if fal
 * exposes it.
 */
export class FalProvider implements ModelProvider {
  readonly name = "fal";

  async generate(args: GenerateArgs): Promise<GenerateResult> {
    void args;
    throw new Error(
      [
        "FalProvider is not implemented yet.",
        "",
        "Before implementing:",
        "  1. Add FAL_KEY to .env.local",
        "  2. Verify the model ids and per-second rates in models.ts against",
        "     fal's current pricing, and set verifiedAt",
        "  3. Implement against the live docs — do not guess the payload shape",
        "",
        "Until then run with MOCK_MODE=1 (the default).",
      ].join("\n"),
    );
  }
}

/** Same reasoning as FalProvider. Higgsfield is a reference, never the backend. */
export class HiggsfieldProvider implements ModelProvider {
  readonly name = "higgsfield";

  async generate(args: GenerateArgs): Promise<GenerateResult> {
    void args;
    throw new Error(
      "HiggsfieldProvider is not implemented yet. Higgsfield is a quality reference only, never the product backend (PRD §21). Run with MOCK_MODE=1.",
    );
  }
}

export function isMockMode(): boolean {
  // Default to mock. Spending money must be an explicit, deliberate act.
  return process.env.MOCK_MODE !== "0";
}

export function providerFor(model: ModelConfig): ModelProvider {
  if (isMockMode()) return new FixtureProvider();
  if (model.provider === "higgsfield") return new HiggsfieldProvider();
  return new FalProvider();
}
