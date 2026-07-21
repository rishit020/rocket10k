# Stage 0 — Model bake-off (Owner: A) — FULL SPEC

**Session opener (paste into Claude Code):** "Read docs/stages/stage-0.md and CLAUDE.md. Build the bake-off harness in /scripts/bake-off exactly as specified. Plan first."

**Why this stage exists:** every unknown that blocks pricing, model choice, and the lip-sync decision gets answered here with ~$150–250 of API spend and zero app code. Output = numbers, not opinions.

## 0.1 Harness structure

```
/scripts/bake-off/
  briefs.ts          # the 10 briefs below, typed
  models.ts          # candidate configs (fal model ids + params + $/sec)
  run.ts             # brief × model matrix runner, resumable
  score.ts           # opens outputs for founder grading (1–5), writes scores.json
  report.ts          # generates docs/bake-off-results.md from logs
  log.jsonl          # one line per attempt (schema below)
```

Log line schema: `{briefId, model, attempt, phase: "keyframe"|"video", seconds, costCents, latencyMs, outputUrl, accepted: null|bool, failureType?: string, notes?}`

## 0.2 The 10 briefs (mirror the golden set; use REAL business photos — Mahin's week-0 owner conversations collect these; supplement with photos you shoot around Cary)

1. **Restaurant dish reveal** — phone photo of a plated dish → slow push-in, steam ambiance.
2. **Storefront cinematic** — across-the-street photo → dolly-style drift, golden-hour grade.
3. **Room transform** — empty room photo → furniture drops/appears (the original bed-from-the-sky test).
4. **Salon before/after** — two photos → transition treatment between them.
5. **Product close-up** — small retail item → orbit/rotate motion.
6. **Event promo** — venue photo → energy pass (light sweep, subtle crowd-feel WITHOUT generating people).
7. **Seasonal offer** — product photo → celebratory motion (falling leaves/snow overlay-safe test).
8. **Team intro (FACE TEST A)** — real person photo → still with subtle motion (blink-level).
9. **Walking person (FACE TEST B)** — person mid-motion photo → continued natural walk.
10. **Talking head (FACE TEST C / lip-sync verdict)** — person photo + 8s script → lip-synced speech.

## 0.3 Model matrix

Per brief: Nano Banana Pro keyframe first (log separately), then image-to-video on: **Kling 3.0 (fal)**, **Veo 3.1 (fal)**, **Seedance (fal)**, **Higgsfield direct (quality control reference; note API pain points encountered)**. Params held constant where possible: ~5s clips, 720p, same prompt template. Face tests C additionally on whatever lip-sync-capable models fal exposes.

## 0.4 Protocol

- Max 3 attempts per brief×model. An attempt is "accepted" if a founder would show it to a paying business.
- Grade blind in score.ts (model names hidden until after grading).
- Record failureType from a fixed enum: `warp, extra-limbs, text-garbled, physics, identity-drift, flicker, motion-dead, other` — these seed `hard_limits`.
- Additional failure probes (one run each, cheapest model): hands manipulating objects, pouring liquid, in-model text ("$9.99 SALE"), two people interacting. Expected to fail; document HOW they fail.

## 0.5 Deliverable: docs/bake-off-results.md must contain

1. **COGS table:** per model — avg cost per ACCEPTED 5s clip (incl. failed attempts), avg attempts-to-accept, avg latency. Then: projected cost per finished 20s/4-scene video = 4 × (keyframe + accepted-clip cost) + Claude calls (~$0.15 est) + Remotion render.
2. **Router verdict:** default model, premium model (2-slot), demo model (cheapest acceptable).
3. **Face policy verdict:** Test A/B/C each pass|fail with example links → PRD §7.6 updated, `hard_limits` entries written.
4. **Hard-limits seed:** ≥15 entries with counter-offer templates ("liquid pour" → "condensation close-up + tilt").
5. **Pricing recommendation:** with real COGS, validate/replace PRD §10 placeholders. Rule: tier price ≥ 3× worst-case tier COGS.

## Acceptance

□ all 10 briefs × 4 models attempted and logged □ blind grades recorded □ report generated with all 5 sections □ hard_limits seed file committed □ founders agree on router config in HANDOFF.md
