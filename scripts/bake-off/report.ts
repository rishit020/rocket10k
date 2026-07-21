/**
 * Generates docs/bake-off-results.md — the Stage 0 deliverable
 * (docs/stages/stage-0.md §0.5). All five required sections.
 *
 * The report never silently presents an estimate as a measurement. If any cost
 * came from a placeholder rate, or any attempt came from a fixture, the output
 * says so at the top and in the affected table. Stage 9 prices tiers off these
 * numbers — a COGS table that looks measured but is guessed would set prices
 * below cost, and nobody would find out until the invoices arrived.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { BRIEFS, FAILURE_PROBES, getBrief } from "./briefs.js";
import {
  ALL_MODELS,
  CLIP_SECONDS,
  getModel,
  unverifiedModels,
} from "./models.js";
import { attemptKey, readLog, type Attempt } from "./log.js";
import { readScores, type Score } from "./score.js";

const OUT_PATH = join(process.cwd(), "docs", "bake-off-results.md");

/** Claude Director/critic calls per finished video, per §0.5. */
const CLAUDE_CENTS_PER_VIDEO = 15;
const SCENES_PER_VIDEO = 4;

export type ModelStats = {
  modelId: string;
  label: string;
  attempts: number;
  accepted: number;
  /** Total spend across ALL attempts, including rejected ones. */
  totalCostCents: number;
  /** Real COGS: total spend ÷ accepted clips. Rejections are not free. */
  costPerAcceptedCents: number | null;
  attemptsToAccept: number | null;
  avgLatencyMs: number | null;
  anyEstimated: boolean;
  anyMock: boolean;
};

export function computeStats(
  attempts: readonly Attempt[],
  scores: Record<string, Score>,
): ModelStats[] {
  return ALL_MODELS.map((model) => {
    const mine = attempts.filter((a) => a.model === model.id);
    const accepted = mine.filter(
      (a) => scores[attemptKey(a)]?.accepted === true,
    );
    const totalCostCents = mine.reduce((s, a) => s + a.costCents, 0);

    return {
      modelId: model.id,
      label: model.label,
      attempts: mine.length,
      accepted: accepted.length,
      totalCostCents,
      // Divide by ACCEPTED, not total. Three attempts to get one usable clip
      // means that clip cost three attempts — that is the number that prices
      // a tier.
      costPerAcceptedCents:
        accepted.length > 0 ? totalCostCents / accepted.length : null,
      attemptsToAccept:
        accepted.length > 0 ? mine.length / accepted.length : null,
      avgLatencyMs:
        mine.length > 0
          ? mine.reduce((s, a) => s + a.latencyMs, 0) / mine.length
          : null,
      anyEstimated: mine.some((a) => !a.costMeasured),
      anyMock: mine.some((a) => a.mock),
    };
  }).filter((s) => s.attempts > 0);
}

const money = (cents: number | null): string =>
  cents === null ? "—" : `$${(cents / 100).toFixed(3)}`;
const num = (n: number | null, d = 1): string =>
  n === null ? "—" : n.toFixed(d);

function faceVerdict(
  attempts: readonly Attempt[],
  scores: Record<string, Score>,
  briefId: string,
): { verdict: string; detail: string } {
  const mine = attempts.filter((a) => a.briefId === briefId);
  if (mine.length === 0)
    return { verdict: "NOT RUN", detail: "no attempts logged" };

  const passes = mine.filter((a) => scores[attemptKey(a)]?.accepted === true);
  const graded = mine.filter((a) => scores[attemptKey(a)]);

  if (graded.length === 0)
    return {
      verdict: "NOT GRADED",
      detail: `${mine.length} attempt(s) ungraded`,
    };
  if (passes.length === 0)
    return {
      verdict: "FAIL",
      detail: `0 of ${graded.length} graded attempts accepted`,
    };

  return {
    verdict: "PASS",
    detail: `${passes.length} of ${graded.length} accepted — ${passes.map((p) => p.model).join(", ")}`,
  };
}

export function buildReport(
  attempts: readonly Attempt[],
  scores: Record<string, Score>,
): string {
  const stats = computeStats(attempts, scores);
  const anyMock = attempts.some((a) => a.mock);
  const anyEstimated = attempts.some((a) => !a.costMeasured);
  const ungraded = attempts.filter((a) => !scores[attemptKey(a)]).length;

  const L: string[] = [];
  L.push("# Bake-off results", "");
  L.push(
    `_Generated ${new Date().toISOString()} from \`scripts/bake-off/log.jsonl\`. Do not edit by hand._`,
    "",
  );

  // ── Validity banner ────────────────────────────────────────────────────
  if (anyMock || anyEstimated || ungraded > 0) {
    L.push("> [!WARNING]", "> **This report is not yet decision-grade.**", ">");
    if (anyMock)
      L.push(
        "> - Contains **fixture** attempts — synthetic outputs from `FixtureProvider`, not real generations. Quality figures are meaningless.",
      );
    if (anyEstimated)
      L.push(
        "> - Contains **estimated** costs from placeholder rates in `models.ts`. Every dollar figure below is a guess.",
      );
    if (ungraded > 0)
      L.push(
        `> - **${ungraded} attempt(s) ungraded.** Acceptance rates are incomplete — run \`npm run bake-off:score\`.`,
      );
    L.push(
      ">",
      "> Do not set prices or pick a router default from this version.",
      "",
    );
  } else {
    L.push(
      "> [!NOTE]",
      "> All attempts are real, graded, and priced from verified rates. Decision-grade.",
      "",
    );
  }

  const totalSpend = attempts.reduce((s, a) => s + a.costCents, 0);
  L.push(
    `**Attempts:** ${attempts.length} · **Graded:** ${attempts.length - ungraded} · **Total spend:** ${money(totalSpend)}`,
    "",
    "---",
    "",
  );

  // ── 1. COGS ────────────────────────────────────────────────────────────
  L.push("## 1. COGS table", "");
  L.push(
    "Cost per accepted clip includes failed attempts — three tries for one usable clip means that clip cost three tries.",
    "",
  );
  L.push(
    "| Model | Attempts | Accepted | Cost / accepted clip | Attempts→accept | Avg latency | Basis |",
  );
  L.push("| --- | ---: | ---: | ---: | ---: | ---: | --- |");
  for (const s of stats) {
    const basis = [
      s.anyMock ? "fixture" : null,
      s.anyEstimated ? "estimated" : "measured",
    ]
      .filter(Boolean)
      .join(" + ");
    L.push(
      `| ${s.label} | ${s.attempts} | ${s.accepted} | ${money(s.costPerAcceptedCents)} | ${num(s.attemptsToAccept, 2)} | ${s.avgLatencyMs === null ? "—" : `${(s.avgLatencyMs / 1000).toFixed(1)}s`} | ${basis} |`,
    );
  }
  L.push("");

  const video = stats.filter(
    (s) =>
      getModel(s.modelId)?.phase === "video" && s.costPerAcceptedCents !== null,
  );
  const keyframe = stats.filter(
    (s) =>
      getModel(s.modelId)?.phase === "keyframe" &&
      s.costPerAcceptedCents !== null,
  );
  const cheapestVideo = [...video].sort(
    (a, b) => (a.costPerAcceptedCents ?? 0) - (b.costPerAcceptedCents ?? 0),
  )[0];
  const cheapestKeyframe = [...keyframe].sort(
    (a, b) => (a.costPerAcceptedCents ?? 0) - (b.costPerAcceptedCents ?? 0),
  )[0];

  L.push(`### Projected cost per finished ${SCENES_PER_VIDEO}-scene video`, "");
  if (cheapestVideo && cheapestKeyframe) {
    const per =
      SCENES_PER_VIDEO *
      ((cheapestKeyframe.costPerAcceptedCents ?? 0) +
        (cheapestVideo.costPerAcceptedCents ?? 0));
    const total = per + CLAUDE_CENTS_PER_VIDEO;
    L.push(
      `Using the cheapest accepted option at each stage (${cheapestKeyframe.label} + ${cheapestVideo.label}):`,
      "",
      `- ${SCENES_PER_VIDEO} × (keyframe ${money(cheapestKeyframe.costPerAcceptedCents)} + clip ${money(cheapestVideo.costPerAcceptedCents)}) = **${money(per)}**`,
      `- Claude calls (Director + critic + vision QC), estimated: ${money(CLAUDE_CENTS_PER_VIDEO)}`,
      `- Remotion render: self-hosted, compute only — not counted here`,
      "",
      `**Projected total: ${money(total)} per finished video.**`,
      "",
      `Pricing rule (§0.5): tier price ≥ 3× worst-case tier COGS. At ${money(total)}/video, a $99 tier covers roughly **${Math.floor(9900 / 3 / Math.max(total, 1))} videos/month** at that multiple.`,
    );
  } else {
    L.push(
      "_Not computable — needs at least one accepted keyframe and one accepted clip._",
    );
  }
  L.push("");

  // ── 2. Router ──────────────────────────────────────────────────────────
  L.push("## 2. Router verdict", "");
  if (video.length === 0) {
    L.push("_Not determinable — no accepted video attempts._", "");
  } else {
    const byQuality = [...video].sort(
      (a, b) => b.accepted / b.attempts - a.accepted / a.attempts,
    );
    const byCost = [...video].sort(
      (a, b) => (a.costPerAcceptedCents ?? 0) - (b.costPerAcceptedCents ?? 0),
    );
    L.push("| Slot | Model | Why |");
    L.push("| --- | --- | --- |");
    L.push(
      `| \`default\` | ${byCost[0]?.label ?? "—"} | Lowest cost per accepted clip |`,
    );
    L.push(
      `| \`premium\` (2 slots) | ${byQuality[0]?.label ?? "—"} | Highest acceptance rate |`,
    );
    L.push(
      `| \`demo\` | ${byCost[0]?.label ?? "—"} | Cheapest acceptable; demo is capped and absorbed |`,
    );
    L.push(
      "",
      "_Proposed from the data. Both founders must confirm in `docs/HANDOFF.md` before it becomes `router.ts` config._",
      "",
    );
  }

  // ── 3. Face policy ─────────────────────────────────────────────────────
  L.push("## 3. Face policy verdict", "");
  L.push("| Test | Brief | Verdict | Detail |");
  L.push("| --- | --- | --- | --- |");
  for (const [test, id] of [
    ["A", "team-intro"],
    ["B", "walking-person"],
    ["C", "talking-head"],
  ] as const) {
    const v = faceVerdict(attempts, scores, id);
    L.push(
      `| ${test} | ${getBrief(id)?.title ?? id} | **${v.verdict}** | ${v.detail} |`,
    );
  }
  L.push(
    "",
    "Any FAIL becomes a `hard_limits` row and updates PRD §7.6. Test C is the lip-sync verdict: fail means lip-sync never ships.",
    "",
  );

  // ── 4. Hard limits ─────────────────────────────────────────────────────
  L.push("## 4. Hard-limits seed", "");
  const failures = new Map<string, { count: number; examples: string[] }>();
  for (const a of attempts) {
    const s = scores[attemptKey(a)];
    if (!s || s.accepted || !s.failureType) continue;
    const e = failures.get(s.failureType) ?? { count: 0, examples: [] };
    e.count += 1;
    if (e.examples.length < 3) e.examples.push(`${a.briefId} / ${a.model}`);
    failures.set(s.failureType, e);
  }

  if (failures.size === 0) {
    L.push("_No graded failures yet — nothing to seed._", "");
  } else {
    L.push("| Failure | Count | Seen in |");
    L.push("| --- | ---: | --- |");
    for (const [type, e] of [...failures].sort(
      (a, b) => b[1].count - a[1].count,
    )) {
      L.push(`| \`${type}\` | ${e.count} | ${e.examples.join("; ")} |`);
    }
    L.push("");
  }
  L.push(
    `§0.5 requires **≥15 hard-limit entries with counter-offers** before Stage 0 is accepted. Observed distinct failure modes so far: **${failures.size}**.`,
    "",
    'A counter-offer turns a refusal into an alternative: `"liquid pour"` → `"condensation close-up + tilt"`. Write them in `docs/hard-limits-seed.md`; Stage 1 loads them into the `hard_limits` table.',
    "",
  );

  // ── 5. Pricing ─────────────────────────────────────────────────────────
  L.push("## 5. Pricing recommendation", "");
  if (anyMock || anyEstimated) {
    L.push(
      "**Cannot be produced from this run.** Pricing requires measured COGS from real generations at verified rates; this report contains fixture and/or estimated figures.",
      "",
      "PRD §16 placeholders stand until then: $99 Starter / $199 Growth / $299 Autopilot.",
      "",
    );
  } else {
    L.push(
      "Validate PRD §16's placeholders against the projected per-video cost above, applying the ≥3× rule to worst-case tier COGS. Record the agreed numbers in `docs/HANDOFF.md` and reflect them in Stage 9.",
      "",
    );
  }

  // ── Appendix ───────────────────────────────────────────────────────────
  L.push("---", "", "## Appendix: coverage", "");
  L.push("| Brief | Attempts | Accepted |");
  L.push("| --- | ---: | ---: |");
  for (const b of [...BRIEFS, ...FAILURE_PROBES]) {
    const mine = attempts.filter((a) => a.briefId === b.id);
    const acc = mine.filter((a) => scores[attemptKey(a)]?.accepted).length;
    L.push(`| ${b.title} | ${mine.length} | ${acc} |`);
  }
  L.push("");

  const unver = unverifiedModels();
  if (unver.length > 0) {
    L.push(
      `**Unverified rates:** ${unver.map((m) => m.label).join(", ")} — placeholders in \`models.ts\`.`,
      "",
    );
  }
  L.push(
    `_Clip length held constant at ${CLIP_SECONDS}s across all models._`,
    "",
  );

  return L.join("\n");
}

function main(): void {
  const { attempts, skipped } = readLog();
  if (skipped > 0)
    console.warn(`⚠ ${skipped} unparseable log line(s) skipped.`);

  if (attempts.length === 0) {
    console.log("No attempts logged. Run `npm run bake-off` first.");
    return;
  }

  const markdown = buildReport(attempts, readScores());
  mkdirSync(join(process.cwd(), "docs"), { recursive: true });
  writeFileSync(OUT_PATH, `${markdown}\n`, "utf8");
  console.log(`Wrote ${OUT_PATH} (${attempts.length} attempts).`);
}

import { pathToFileURL } from "node:url";
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
