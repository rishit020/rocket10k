# STAGES.md — Rocket build plan (FINAL — pipeline-first)

**How to use:** one stage per Claude Code session. `git pull` → HANDOFF.md → your stage → plan mode if >5 files → build → check every acceptance box → `/wrap-up`. Owner = lead; the other builder reviews the PR (code-review plugin). **A = Akshar (functionality + admin UI) · R = Rishit (owner UI/design).** Mahin's GTM track runs in parallel (marked ◆ where it intersects).

| #   | Stage                                            | Owner | Phase |
| --- | ------------------------------------------------ | ----- | ----- |
| 0   | Model bake-off ◆                                 | A     | V1a   |
| 1   | Scaffold + harness                               | A     | V1a   |
| 2   | Brand brain + translation layer                  | A     | V1a   |
| 3   | Generation pipeline                              | A     | V1a   |
| 4   | Operator admin ("okay UI") ◆ CONCIERGE MILESTONE | A     | V1a   |
| 5   | Design system + landing page ◆                   | R     | V1b   |
| 6   | Guided creation flow UI                          | R     | V1b   |
| 7   | Generation theater + review/tweak                | R     | V1b   |
| 8   | Quick-ask lane + post kit + export               | A     | V1b   |
| 9   | Billing + metering                               | A     | V1b   |
| 10  | Instant demo + onboarding                        | R     | V1b   |
| 11  | Golden gate + self-serve launch ◆                | A+R   | V1b   |

## Stage 0 — Model bake-off (A) ◆

Full spec: `docs/stages/stage-0.md`. ◆ Mahin's week-0 owner conversations collect the real business photos the briefs use. Outputs: COGS table, router config (default/premium/demo), lip-sync verdict, ≥15 hard-limit seeds, pricing recommendation.
**Accept:** □ 10 briefs × 4 models logged □ blind grades □ report w/ all 5 sections □ hard-limits committed □ router config agreed in HANDOFF.

## Stage 1 — Scaffold + harness (A)

Full spec: `docs/stages/stage-1.md` (DDL, contracts, model client, hooks, plugins, git settings). Adds vs v1: `lib/translation/` module scaffold, `assets` + `enhanced_stills` tables, `projects.kind/trigger`, `brand_profiles.offerings/voice_avoid/learned`, `businesses.daily_cogs_cap_cents`.
**Accept:** □ dev clean, auth round-trips □ migration + RLS verified □ test model call writes `generations` w/ cost □ Inngest hello fires □ hook bounces a type error □ `/wrap-up` end-to-end □ CI green.

## Stage 2 — Brand brain + translation layer (A)

IG + website scrape → Claude-drafted Brand Profile (segment, offer, offerings w/ prices, audience, tone, voice_avoid, colors, facts ≥5, goal) → minimal confirm screen (R polishes Stage 10) → scraped photos to R2 pool. `lib/translation`: two-layer prompt engine (general SMB layer + per-business layer), versioned prompt constants for all 8 call types (PRD §16.3). No prompt strings anywhere else.
**Accept:** □ 3 real businesses ingest <60s w/ sensible profiles □ translation layer is the only prompt source (grep-verified) □ photos pooled □ segment captured.

## Stage 3 — Generation pipeline (A) — the core

PRD §5.2 end-to-end: recipe select → 5 script variants → judge (rubric + banned + specificity + honesty) → image stage (enhancement presets; cheap-iterate/premium-final routing) → scene generation (router) → vision QC (≤2 regens, Ken-Burns fallback) → Remotion assembly (beat grid, overlays) → post-kit → deliver. ~15 seed recipes (incl. food presets: Appetizing Close-Up, Steam & Sizzle, Hero Dish Slow Pan, Golden-Hour Relight) + rubric + banned phrases as DB rows. Traceability chain persisted. Progress events per step.
**Build FIRST (before any real model call):** `lib/models` provider-router with a `FixtureProvider` behind `MOCK_MODE=1` — canned clips on disk (1 good, 1 glitchy → triggers QC retry, 1 wrong-aspect → triggers Ken-Burns). No video provider has a sandbox mode; every real Kling/Veo/Wan call bills, so pipeline logic is tested on fixtures for free. Real calls only in one flagged nightly smoke test, never on PR. **Golden-set eval as a CI gate** (promptfoo or Vitest); calibrate the Claude-vision judge against founders' blind grades (Cohen's kappa > 0.6) before trusting it — Claude judge, NOT Gemini (Nano Banana is Gemini-based → self-preference bias). Vision QC: sample 3–8 frames/scene + Batch API + prompt-cached rubric + Haiku for cheap frame checks.
**Accept:** □ 3 golden briefs run unattended □ every call in ledger; COGS/video queryable □ QC catches a planted bad scene □ no model-drawn text □ survives worker restart □ chain photo→still→scene→render queryable □ founders rate ≥1 output ≥4/5.

## Stage 4 — Operator admin (A) ◆ **CONCIERGE MILESTONE**

Founder-only "okay UI" (functional, unthemed): client CRUD · batch photo upload + usable toggles + capacity nudge (<15) · run pipeline w/ recipe/params · queue view w/ per-stage status + one-click retry-at-failed-stage · output review (clip + still + original side-by-side) · tags (draft/approved/used) · download · per-client + per-batch cost rollups · daily COGS circuit breaker w/ override · recipes/rubrics/hard-limits CRUD.
◆ **From here Mahin serves paying concierge clients through this panel while Stages 5–10 build the owner app.** Operator metric: ≥60% clips client-ready without rework.
◆ **Research-study support (the AI-vs-traditional pilot):** every project/post carries a `study_arm` tag (`ai` | `traditional` | `none`) and admin gets a manual metrics-entry form (reach, views, likes, saves, profile actions per post — typed in from IG insights until V2 automates ingestion). One consent checkbox + plain-language data-use note per client at onboarding.
**Accept:** □ founder goes folder-of-photos → ≥4 client-ready 9:16 clips in one sitting □ failed stage retries without restarting chain □ breaker blocks past-cap jobs □ costs visible per clip/client/batch □ Mahin onboarded and runs one real client unassisted.

## Stage 5 — Design system + landing page (R) ◆

design-refs/ populated (5–10 screenshots + steal-notes) · tokens · base components w/ Framer Motion states · app shell + auth screens · landing page LIVE (hero: real phone photo → finished clip from Stage 4's concierge work; agency-cost anchor; founding-rate CTA). ◆ Landing = Mahin's walk-in destination.
**Accept:** □ tokens are the only style values □ screenshot-compare passes □ landing live, responsive, Lighthouse ≥90 mobile □ uses a real concierge-client clip (with permission).

## Stage 6 — Guided creation flow UI (R) — on contract mocks, then wired

Idea input · triage states (feasible / counter-offer) · shot list · QR handoff → phone capture (camera per shot) · upload progress · photo QC feedback (pass / retake-with-reason) · project shell. Wire to real endpoints at end of stage.
**Accept:** □ full flow desktop+mobile □ camera opens on iOS Safari + Android Chrome □ uploads hit R2 □ screenshot-compare passes □ zero contract deviations.

## Stage 7 — Generation theater + review/tweak (R)

Live theater from `project.step.progress` (scene cards sketch → still → clip; director-language status; ZERO spinners) · player + delivery · tweak: chips + free text → edit plan preview (scene scope + slot cost) → confirm → scene-scoped regen · post-kit display (copy caption, hooks, audio deep link).
**Accept:** □ theater reflects real state ≤2s □ chip tweak re-renders only its scene □ cost preview before every regen □ screenshot-compare passes.

## Stage 8 — Quick-ask lane + post kit + export (A)

Quick-ask pipeline (PRD §5.3): intent → translation layer → pool-photo pick → enhance + overlay (or single-scene motion) → QC → deliver <1 min; enhancement-only enforced (honesty check hard-fails invented subjects) · post-kit hardening (specificity test) · BPM audio rec + deep links · exports 9:16/1:1/16:9 (+4:5) · derivatives (cover/story/square) · record-your-own VO (script display + upload + Remotion mix).
**Accept:** □ salmon-special-style ask → on-brand piece <60s from real pool □ invented-subject ask gets refused w/ counter-offer □ kit fails the "could be anyone" test = reject □ deep links open on phone □ derivative costs logged image-tier.

## Stage 9 — Billing + metering (A)

Stripe THREE tiers ($99 Starter / $199 Growth / $299 Autopilot — differentiator = how much owner does vs Rocket does; validate amounts vs Stage 0 COGS) · card on file, auto-converts · slot accounting (video 1 / premium 2 / first regen free / later 0.25 / quick-ask 0.1 / derivative 0.05 / QC-fail refund) · monthly caps + daily breaker unified · upgrade path · admin margin dashboard from `generations`.
**Accept:** □ subscribe→generate→decrement→cap→upgrade in test mode □ QC failure provably refunds □ breaker + slots both enforce □ margin dashboard shows real numbers □ no unmetered generation path (grep-verified).

## Stage 10 — Instant demo + onboarding (R)

Demo on verified signup (A pairs: 3 scenes, demo tier, $1–2 cap, watermark) · reveal screen ("made from your own photos") + founding CTA · Brand Profile confirm polished (quiz prompts folded in) · empty/error/loading states everywhere · onboarding motion pass.
**Accept:** □ signup → demo playing ≤3 min p50 □ demo COGS ≤ cap in ledger □ email-gated □ watermarked □ non-technical tester completes onboarding unaided.

## Stage 11 — Golden gate + self-serve launch (A+R) ◆

`npm run golden-set` + blind-grading admin (A) · both grade all 10 · fix until ≥8/10 rated ≥4 by both · bug bash on 3 real phones · error audit · rate limits + abuse caps · ◆ concierge clients convert to accounts at founding rate · V1.5 flag: auto-baseline pulse (1–2 pieces/wk from pool) ships with self-serve open door · Meta app review status check (started during V1b for V2 publishing).
**Accept:** □ golden gate passed + recorded □ ≥3 concierge clients converted to self-serve accounts □ pricing final on landing □ on-call plan (alerts → founder phone) □ V1.5 pulse behind a feature flag, tested on one account.

## V2 stages (spec'd after launch — PRD §11)

12 research agent + recipe cron (A) · 13 7-day plan + multi-format + approval queue (A→R) · 14 CTA tracking layer + offer policy engine (A) · 15 metrics ingestion (IG/GBP + screenshot parsing) + claims/compliance filter (A) · 16 publishing + scheduling (A) · 17 ROI report (A→R) · 18 POS/Shopify overlay (A).

## Research & GTM phases (parallel to the build — PRD §18 & §20, not code stages)

- **R&D first:** hands-on Higgsfield (~$25) to learn the medium + set the real quality bar BEFORE building. Higgsfield stays as R&D sandbox + cheap by-hand research fallback (never the product backend).
- **Free 10 (one vertical, run by hand):** starts once there's a working pipeline (or by-hand if needed). NOT the official study — R&D + demo reel + proof to recruit the professor. Free = zero willingness-to-pay signal.
- **Professor (psych/human-behavior):** recruited on the free-10 proof; designs the official study AND is the backup research-funding source. Recruit EARLY.
- **Paid pilots ($99–299/mo, run by hand):** each = ONE month on ONE frozen pipeline version. Revenue AND official study at once. Full product builds on a parallel branch during this. (Research protocol/ISEF details: RESEARCH.md — Akshar + Mahin only.)
- **Study design:** per business, raw video vs AI-enhanced, identical captions/audio, measure engagement + tagged-link purchase intent. Version held constant across the whole study.
- **Pre-commit a written stop-number** (~25–30 genuine asks across ≥2 verticals) before starting; hitting it with zero paid triggers the professor-funding conversation.
- **After the ISEF cut / ~50:** research stops → pure product + scale. THREE tiers: $99 Starter (you drive) / $199 Growth (co-pilot) / $299 Autopilot (runs itself).
- **Rocket agent (PRD §17):** owner chat surface in the full product; founders act as the manual agent during pilots.
