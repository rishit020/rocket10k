/**
 * Candidate model configs for the bake-off (docs/stages/stage-0.md §0.3).
 *
 * ─────────────────────────────────────────────────────────────────────────
 * READ BEFORE TRUSTING ANY NUMBER IN THIS FILE
 *
 * The `estimatedCentsPerSecond` values are PLACEHOLDERS. They are not quoted
 * from any provider price list and must be replaced with real published rates
 * before a paid run. They exist so the harness can compute a projected spend
 * and refuse to start a run that would blow the budget.
 *
 * The bake-off's whole purpose is to produce real COGS numbers, so the report
 * prefers `actualCostCents` returned by the provider whenever the adapter can
 * supply it, and falls back to the estimate only when it cannot. Any figure
 * derived from an estimate is marked as such in the generated report — an
 * estimated COGS table quietly presented as measured is exactly how you end up
 * pricing a tier below its true cost.
 *
 * Update checklist before spending money:
 *   1. Replace every estimate with the provider's current published rate.
 *   2. Set `verifiedAt` to the date you checked.
 *   3. Re-run `npm run bake-off -- --dry-run` and confirm the projected spend.
 * ─────────────────────────────────────────────────────────────────────────
 */

export type Provider = "fal" | "higgsfield" | "anthropic";
export type Phase = "keyframe" | "video";

export type ModelConfig = {
  /** Stable id used in logs and scores. Never rename after a run starts. */
  id: string;
  label: string;
  provider: Provider;
  /** Provider-side model identifier. */
  modelId: string;
  phase: Phase;
  /** PLACEHOLDER — see file header. */
  estimatedCentsPerSecond: number;
  /** ISO date the rate was last checked against the provider's pricing page. */
  verifiedAt: string | null;
  /** Whether this model can attempt lip-sync (face test C). */
  lipSync: boolean;
  notes?: string;
};

/** Nominal clip length, held constant across models so costs compare (§0.3). */
export const CLIP_SECONDS = 5;
export const TARGET_RESOLUTION = "720p";

/** Max attempts per brief × model before giving up (§0.4). */
export const MAX_ATTEMPTS = 3;

/**
 * Keyframe stage. Runs first and is logged separately so the report can split
 * "cost of the still" from "cost of the motion" — they scale differently and a
 * cheap keyframe with an expensive clip prices very differently from the
 * reverse.
 */
export const KEYFRAME_MODELS: readonly ModelConfig[] = [
  {
    id: "nano-banana-pro",
    label: "Nano Banana Pro",
    provider: "fal",
    modelId: "fal-ai/nano-banana-pro",
    phase: "keyframe",
    estimatedCentsPerSecond: 0,
    verifiedAt: null,
    lipSync: false,
    notes:
      "Priced per image, not per second — the runner logs a flat per-call cost for keyframes. Gemini-based, which is why it must NEVER be the vision judge (CLAUDE.md: self-preference bias).",
  },
] as const;

/** Image-to-video candidates. */
export const VIDEO_MODELS: readonly ModelConfig[] = [
  {
    id: "kling-3",
    label: "Kling 3.0",
    provider: "fal",
    modelId: "fal-ai/kling-video/v3/pro/image-to-video",
    phase: "video",
    estimatedCentsPerSecond: 0,
    verifiedAt: null,
    lipSync: false,
  },
  {
    id: "veo-3-1",
    label: "Veo 3.1",
    provider: "fal",
    modelId: "fal-ai/veo/3.1/image-to-video",
    phase: "video",
    estimatedCentsPerSecond: 0,
    verifiedAt: null,
    lipSync: false,
  },
  {
    id: "seedance",
    label: "Seedance",
    provider: "fal",
    modelId: "fal-ai/bytedance/seedance/v1/pro/image-to-video",
    phase: "video",
    estimatedCentsPerSecond: 0,
    verifiedAt: null,
    lipSync: false,
  },
  {
    id: "higgsfield",
    label: "Higgsfield (reference)",
    provider: "higgsfield",
    modelId: "higgsfield-direct",
    phase: "video",
    estimatedCentsPerSecond: 0,
    verifiedAt: null,
    lipSync: true,
    notes:
      "Quality-control REFERENCE ONLY. Higgsfield is never the product backend (CLAUDE.md / PRD §21) — it sets the bar the real stack has to clear. Log API pain points in the attempt notes. Its terms make uploads non-confidential, so do not send a client photo without disclosure.",
  },
] as const;

export const ALL_MODELS: readonly ModelConfig[] = [
  ...KEYFRAME_MODELS,
  ...VIDEO_MODELS,
];

export function getModel(id: string): ModelConfig | undefined {
  return ALL_MODELS.find((m) => m.id === id);
}

/** True when every rate has been checked — the gate for a paid run. */
export function ratesVerified(): boolean {
  return ALL_MODELS.every((m) => m.verifiedAt !== null);
}

export function unverifiedModels(): readonly ModelConfig[] {
  return ALL_MODELS.filter((m) => m.verifiedAt === null);
}
