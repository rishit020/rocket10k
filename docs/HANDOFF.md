# HANDOFF.md — read me first, every session

_Updated at the end of every build session. The next founder's Claude Code session starts here. Keep it under one screen — history lives in git, not here._

## Current state

- **Active stage:** Stage 0 — Model bake-off (Owner: A). Harness **built and verified**; the paid run has **not** happened.
- **Last completed:** repo re-based onto the v3.0 PRD; bake-off harness landed.
- **Main is green:** yes — https://github.com/rishit020/rocket

## What happened last session

- **Docs re-based onto the v3.0 PRD.** New `PRD.md`, `STAGES.md`, `CLAUDE.md`, `stages/stage-0.md`, `stages/stage-1.md` are now source of truth. The previous operator-assisted docs moved to `docs/archive/v1-operator-assisted/` with a README explaining the supersession. This was mandatory, not cosmetic: the old `CLAUDE.md` explicitly forbade Inngest, Remotion, Stripe, and R2, which the current PRD requires — it would have blocked the build.
- **Stage 0 bake-off harness built** in `scripts/bake-off/` exactly to the §0.1 layout: 10 briefs + 4 failure probes, model matrix, resumable runner, blind scorer, 5-section report generator.
- **Verified end-to-end against fixtures** — 141 attempts across 47 brief×model units, resume proven (second run: 0 units), report generated with all 5 sections. Zero spend. Synthetic artifacts deleted afterwards.
- 19 new tests (53 total, all passing).

## Decisions made (that aren't in the PRD yet)

- **Fixtures are the default; spending is opt-in.** `MOCK_MODE` defaults to on. A real run needs `MOCK_MODE=0` **and** every rate in `models.ts` carrying a `verifiedAt`. The runner currently refuses `MOCK_MODE=0` by design — the shipped rates are placeholders and the projected-spend figure would be meaningless.
- **`FalProvider` / `HiggsfieldProvider` deliberately throw.** Implementing them against a guessed payload shape yields code that typechecks and then fails after billing. They get written against live docs, with a key in hand.
- **Cost per accepted clip includes failed attempts.** Dividing by total attempts instead would understate COGS by the retry rate and price a tier below cost.
- **The report refuses to produce a pricing recommendation** from fixture or estimated data, and prints a "not decision-grade" banner.
- **`RESEARCH.md` is gitignored.** It is marked "Akshar + Mahin only" and says it is not part of the shared product docs. Keep a local copy; do not commit.
- **Stack drift from the PRD, accepted:** repo is on **Next.js 16.2** (PRD §21 says 15) and **Tailwind v4**. Both are current and working; no reason to downgrade. Flagging so it is not mistaken for an error.

## Gotchas / broken / weird

- **Stage numbers are ambiguous across the archive boundary.** Old Stage 0 = foundation (done); current Stage 0 = bake-off. Always qualify: "current Stage 3", not "Stage 3". See `docs/archive/v1-operator-assisted/README.md`.
- **The existing schema is the OLD one.** `profiles`, `businesses`, `business_members`, `internal_roles` are live in Supabase and do not match the current `stages/stage-1.md` DDL. Reconciling them is current Stage 1 work — see "Next up".
- **Email confirmation is OFF** in the Supabase project. Must be re-enabled before real customers — `docs/PRODUCTION-CHECKLIST.md`.
- **RLS is not enough on its own.** Policies gate _rows_; `GRANT` gates _table access_. Hosted Supabase auto-grants on new `public` tables so a missing grant is invisible locally — CI's from-scratch apply is the only thing that catches it. Current Stage 1 adds ~15 tables; every one needs an explicit grant in the same migration. This cost two CI cycles to learn.

## Next up

Two independent tracks; either can go first.

**Track A — run the bake-off (needs money + keys + photos).** Blocked on: a `FAL_KEY`, verifying the real per-second rates in `models.ts`, implementing `FalProvider`, and 10 real business photos. Budget $150–250. Read `scripts/bake-off/README.md` first. Output: COGS table, router config, face-policy verdict, ≥15 hard-limits, pricing recommendation.

**Track B — current Stage 1 (scaffold + harness).** Buildable now, no spend. Session opener:

> Read `docs/stages/stage-1.md` and `CLAUDE.md`. Reconcile the existing schema to the Stage 1 DDL and complete the scaffold. Plan first, show me the plan before executing.

Stage 1 is a schema rewrite. Safe right now — the database has 0 users — and painful later. Carry forward: keep `internal_roles` (the Stage 1 DDL has no way to gate the Stage 4 admin panel), and put an explicit `GRANT` in the same migration as every new table.

## Contracts changed?

- no — `/contracts` still holds only the Stage-0-era auth schemas. Current Stage 1 replaces them with the §1.3 set, and that needs both founders' sign-off.
