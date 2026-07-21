# CLAUDE.md — Rocket (working title)

AI social marketing for small businesses (full content engine: images + short video + motion graphics; VIDEO enhancement is the differentiator). Pipeline-first build. Research/ISEF protocol lives in RESEARCH.md (Akshar + Mahin only) — not part of these shared docs. V1a = generation pipeline + operator admin (concierge clients served through it). V1b = owner-facing app on the same pipeline. Spec: `docs/PRD.md` (FINAL synthesis). Plan: `docs/STAGES.md`. Read `docs/HANDOFF.md` first, every session.

## Golden rules (never violate)

1. **Grounded generation.** Every piece of content — video AND images, guided AND quick-ask — derives from real photos/clips the business provided. Nothing invented from scratch. **Every generation requires BOTH a photo/clip (raw material) AND text intent (the instruction)** — models can't reliably guess intent from a photo alone; missing either → quality drops to slop, so both are required (in the full product, text intent = owner request + brand context).
2. **Beautify, never fabricate (the authenticity line).** AI may generate DECORATIVE elements freely (motion graphics, kinetic typography, animated callouts, backgrounds, transitions, effects, logo animations). AI may NOT fabricate REPRESENTATIONAL content (the business's products/food/space/people/results — must be grounded in real footage). Test: "would a customer feel deceived if they knew THIS element was AI-generated?" Legal + trust + research integrity. Full detail: PRD §9.
3. **The owner's firewall is the finished piece.** No storyboard approvals. QC is internal: Claude-vision per scene, ≤2 auto-retries, Ken-Burns fallback — never ship garbage, never block.
4. **One translation layer.** `lib/translation` is the ONLY code that constructs generation prompts (intent + Brand Profile → two-layer system prompt). Nothing else builds prompts. Ever.
5. **Every model call is metered.** All fal/Anthropic/ElevenLabs calls go through `lib/models/client.ts` → `generations` row (model, seconds, cost, retries, accepted). Slot check + per-client daily COGS circuit breaker enforced before any paid job.
6. **The video model never draws text.** All text = Remotion overlay layer.
7. **No copyrighted audio in the system.** No hosting/streaming/previewing. Trending audio = deep link + sync note in the post kit.
8. **Taste lives in data, not code.** Recipes, rubrics, banned phrases, presets, thresholds = DB rows edited via admin.
9. **Golden gate.** Owner-facing launch is blocked until the golden set passes (PRD §7.5). Operator/concierge use is allowed earlier — founders ARE the QC there.
10. **Traceability.** Every output traces original photo → enhanced still → scene → render, with per-stage cost.
11. **The Rocket agent (`lib/agent`) orchestrates; it never builds prompts.** One persistent agent per business holds the living Brand Profile + history, talks to the owner, and routes intent (guided project / quick-ask / tweak / V2 plan). It decides WHAT and WITH WHAT CONTEXT; `lib/translation` decides HOW to phrase; the pipeline executes. Concierge phase = founders ARE the agent (manual).

## Stack

Next.js 15 App Router · TS strict · Tailwind · Supabase (Postgres/Auth/RLS) · Inngest (all pipelines/crons/progress events) · Remotion (assembly + overlays) · Cloudflare R2 (originals NEVER overwritten) · **direct model APIs (Kling/Veo/Wan/Nano Banana — code control; fal OK as early shortcut, trivial swap)** · Anthropic API · Stripe · Framer Motion. Higgsfield = hand-run R&D sandbox + research fallback only, NOT the backend.

## Repo map & lanes (soft — leads, not walls)

- `/lib/translation`, `/lib/agent`, `/lib/pipeline`, `/lib/models`, `/lib/billing`, `/inngest`, `/lib/db`, `/app/admin` — **A leads** (functionality + operator UI)
- `/app` (owner-facing), `/components`, `/styles`, `docs/design-refs/` — **R leads** (UI/design; some functionality crossover expected)
- `/contracts` — Zod schemas = LAW. Changes need both builders. Flag any cross-lane edit in HANDOFF.md.

## Session protocol

`git pull` → read HANDOFF.md → read your stage in STAGES.md → build → acceptance boxes → `/wrap-up`. One stage per session. `/clear` between tasks. UI sessions: design-refs in, Playwright screenshot-compare out.

## Planning & agent policy (calibrated — no plan theater)

- **Plan mode ONLY when:** touching >5 files, changing schema or `/contracts`, integrating an unfamiliar library, anything in `lib/pipeline`/`lib/translation`/`lib/agent`, **OR any RLS policy or cost-ledger change regardless of file count** (data-leak / silent-money-loss blast radius). Everything else: just do it — the hooks verify.
- **Protect the main context.** Delegate context-heavy side work to subagents that return summaries: "research the Remotion API for X and report back," "review this diff for security issues," "write tests for these contracts." The main session keeps building; the subagent burns its own context, not yours.
- **Parallel subagents:** parallel is fine when lanes don't overlap — separate worktrees or non-shared folders can build simultaneously. The only hard ban: two agents writing the SAME files/folder at once, or anyone editing `/contracts` while another writes against it. Read-only tasks (research, review, test-drafting) always parallelize freely.
- **Context hygiene:** if the session starts forgetting earlier decisions, stop, `/wrap-up` what's done, `/clear`, resume from the stage doc — never push a degraded session to finish a stage.
- **NEVER autonomously loop** (plan mode + human diff review only): Supabase RLS, Stripe/billing, the `lib/translation` prompt module, the LLM-judge rubric rows, the `generations` cost ledger / COGS breaker, schema/`/contracts`. Loops are fine for the test/refactor/lint work AROUND these. The rule: the verifier must be external to what the agent can edit — a Stop hook checks no test files were deleted (grep the diff).
- **Mock layer is mandatory, build it FIRST (Stage 3):** no video provider has a test/sandbox mode — every Kling/Veo/Wan call bills. `lib/models` needs a `FixtureProvider` (canned clips on disk incl. a glitchy one to trigger QC retry + a wrong-aspect one to trigger Ken-Burns) behind `MOCK_MODE=1`. Real calls only in one flagged nightly smoke test, never on PR.
- **The vision judge must be Claude, never Gemini** — Nano Banana is Gemini-based; a Gemini judge shows self-preference bias on its own output. Calibrate the judge against founders' blind grades (Cohen's kappa > 0.6) BEFORE trusting it; version the rubric; recalibrate quarterly.

## Git

One branch per stage (`stage-N-name`) · squash-merge · auto-delete branches · main always green · `/wrap-up` = checks → commit → push → PR → merge if green → update HANDOFF.md.

## Verification loops

PostToolUse hook: typecheck + lint on every edit (fix in-session) · `npm run golden-set` after any pipeline/prompt/recipe change · Playwright screenshots vs design-refs for UI.

## Conventions

Zod at every boundary; no `any` · secrets server-side only · Inngest steps small + idempotent + emit `project.step.progress` · costs in integer cents, durations in ms · friendly user-facing errors, raw errors to logs · originals in R2 are immutable.

## Commands

`npm run dev` · `typecheck` · `lint` · `test` · `golden-set` · `bake-off`

## Harness

Plugins: typescript-lsp, frontend-design, commit-commands, code-review, superpowers, context7. Playwright: use the **CLI** (~4x fewer tokens than the MCP; saves YAML snapshots to disk). MCP: Supabase (DEV keys only). **GitHub: use `gh` CLI, NOT the MCP** (~17x cheaper + prompt-injection surface). Stripe at Stage 9 (prefer Stripe CLI + skill over MCP). Don't add servers — context cost is the dominant concern; 3 servers not 13. Run `/checkup` periodically to prune unused skills/MCPs.

**Native loops (use these, not bash Ralph loops):** `/goal <condition>` — works until a SEPARATE evaluator model verifies the condition (built-in reward-hack defense); `/loop` — polling; `/batch` — fan a mechanical change across worktrees. Only wire loops to real verifiers (typecheck/lint/test/screenshot/golden-set). Set `--max-iterations` + a budget guard on any unattended loop.
