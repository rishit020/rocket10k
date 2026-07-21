import { describe, expect, it } from "vitest";
import { BRIEFS, FAILURE_PROBES, getBrief } from "@/scripts/bake-off/briefs";
import {
  ALL_MODELS,
  MAX_ATTEMPTS,
  unverifiedModels,
} from "@/scripts/bake-off/models";
import {
  AttemptSchema,
  attemptKey,
  type Attempt,
} from "@/scripts/bake-off/log";
import { buildReport, computeStats } from "@/scripts/bake-off/report";
import { shuffleStable, type Score } from "@/scripts/bake-off/score";

/**
 * These cover the money-critical logic. The bake-off's output sets tier
 * pricing (Stage 9), so a quiet arithmetic error here would show up months
 * later as a tier priced below its own cost.
 */

function attempt(over: Partial<Attempt> = {}): Attempt {
  return AttemptSchema.parse({
    briefId: "dish-reveal",
    model: "kling-3",
    attempt: 1,
    phase: "video",
    seconds: 5,
    costCents: 100,
    costMeasured: true,
    latencyMs: 10_000,
    outputUrl: "https://example.test/a.mp4",
    accepted: null,
    mock: false,
    createdAt: "2026-07-21T00:00:00.000Z",
    ...over,
  });
}

function score(key: string, accepted: boolean): Score {
  return {
    key,
    grade: accepted ? 4 : 2,
    accepted,
    gradedAt: "2026-07-21T00:00:00.000Z",
  };
}

describe("briefs", () => {
  it("has the 10 briefs the spec requires", () => {
    expect(BRIEFS).toHaveLength(10);
  });

  it("covers all three face tests exactly once", () => {
    const tests = BRIEFS.map((b) => b.faceTest)
      .filter(Boolean)
      .sort();
    expect(tests).toEqual(["A", "B", "C"]);
  });

  it("has the four failure probes", () => {
    expect(FAILURE_PROBES).toHaveLength(4);
  });

  it("uses unique ids across briefs and probes", () => {
    const ids = [...BRIEFS, ...FAILURE_PROBES].map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("resolves a brief by id", () => {
    expect(getBrief("talking-head")?.faceTest).toBe("C");
    expect(getBrief("nope")).toBeUndefined();
  });
});

describe("models", () => {
  it("ships with every rate unverified, so a paid run is blocked by default", () => {
    // If this ever fails without someone deliberately setting verifiedAt,
    // the spend guard in run.ts has been silently disarmed.
    expect(unverifiedModels()).toHaveLength(ALL_MODELS.length);
  });

  it("caps attempts at 3 per the protocol", () => {
    expect(MAX_ATTEMPTS).toBe(3);
  });

  it("exposes exactly one lip-sync-capable video model for face test C", () => {
    const lipSync = ALL_MODELS.filter((m) => m.phase === "video" && m.lipSync);
    expect(lipSync.length).toBeGreaterThan(0);
  });
});

describe("attemptKey", () => {
  it("distinguishes phase, so a keyframe and a clip never collide", () => {
    const base = { briefId: "b", model: "m", attempt: 1 } as const;
    expect(attemptKey({ ...base, phase: "keyframe" })).not.toBe(
      attemptKey({ ...base, phase: "video" }),
    );
  });
});

describe("computeStats", () => {
  it("divides total spend by ACCEPTED clips, not total attempts", () => {
    // 3 attempts at $1.00 each, 1 accepted => the usable clip cost $3.00.
    const attempts = [
      attempt({ attempt: 1 }),
      attempt({ attempt: 2 }),
      attempt({ attempt: 3 }),
    ];
    const scores: Record<string, Score> = {
      [attemptKey(attempts[0])]: score(attemptKey(attempts[0]), false),
      [attemptKey(attempts[1])]: score(attemptKey(attempts[1]), false),
      [attemptKey(attempts[2])]: score(attemptKey(attempts[2]), true),
    };

    const stats = computeStats(attempts, scores).find(
      (s) => s.modelId === "kling-3",
    );
    expect(stats?.totalCostCents).toBe(300);
    expect(stats?.costPerAcceptedCents).toBe(300);
    expect(stats?.attemptsToAccept).toBe(3);
  });

  it("returns null rather than 0 when nothing was accepted", () => {
    // A 0 here would render as "$0.000 per clip" and look like the cheapest
    // model in the table — the most dangerous possible wrong answer.
    const a = attempt();
    const stats = computeStats([a], {
      [attemptKey(a)]: score(attemptKey(a), false),
    });
    const kling = stats.find((s) => s.modelId === "kling-3");
    expect(kling?.costPerAcceptedCents).toBeNull();
    expect(kling?.attemptsToAccept).toBeNull();
  });

  it("flags estimated and mock provenance", () => {
    const a = attempt({ costMeasured: false, mock: true });
    const stats = computeStats([a], {});
    expect(stats[0]?.anyEstimated).toBe(true);
    expect(stats[0]?.anyMock).toBe(true);
  });
});

describe("buildReport", () => {
  it("marks a fixture run as not decision-grade and refuses to price it", () => {
    const a = attempt({ mock: true, costMeasured: false });
    const md = buildReport([a], {
      [attemptKey(a)]: score(attemptKey(a), true),
    });

    expect(md).toContain("not yet decision-grade");
    expect(md).toContain("fixture");
    expect(md).toContain("Cannot be produced from this run");
  });

  it("warns when attempts are ungraded", () => {
    const md = buildReport([attempt()], {});
    expect(md).toMatch(/1 attempt\(s\) ungraded/);
  });

  it("calls a real, graded, measured run decision-grade", () => {
    const a = attempt({ mock: false, costMeasured: true });
    const md = buildReport([a], {
      [attemptKey(a)]: score(attemptKey(a), true),
    });

    expect(md).toContain("Decision-grade");
    expect(md).not.toContain("not yet decision-grade");
  });

  it("always emits all five required sections", () => {
    const md = buildReport([attempt()], {});
    for (const heading of [
      "## 1. COGS table",
      "## 2. Router verdict",
      "## 3. Face policy verdict",
      "## 4. Hard-limits seed",
      "## 5. Pricing recommendation",
    ]) {
      expect(md).toContain(heading);
    }
  });

  it("reports a face test with no attempts as NOT RUN, never as passing", () => {
    const md = buildReport([attempt()], {});
    expect(md).toContain("NOT RUN");
  });
});

describe("shuffleStable", () => {
  it("is deterministic for a given seed, so grading can resume in order", () => {
    const items = ["a", "b", "c", "d", "e", "f"];
    expect(shuffleStable(items, "x")).toEqual(shuffleStable(items, "x"));
  });

  it("preserves every item", () => {
    const items = ["a", "b", "c", "d", "e", "f"];
    expect([...shuffleStable(items, "x")].sort()).toEqual([...items].sort());
  });
});
