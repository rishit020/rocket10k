# Bake-off harness — Stage 0

Spec: `docs/stages/stage-0.md`. Answers the questions that block pricing, model
choice, and the lip-sync decision, with numbers instead of opinions.

## Order of operations

```bash
npm run bake-off -- --dry-run   # plan + projected spend, nothing executed
npm run bake-off                # fixtures — free, no network, no spend
npm run bake-off:score          # blind grading, writes scores.json
npm run bake-off:report         # writes docs/bake-off-results.md
```

Fixtures are the default. Spending money requires `MOCK_MODE=0` **and** verified
rates — see below.

## Before spending a cent

The harness refuses a real run until every model in `models.ts` has a real
per-second rate and a `verifiedAt` date. The shipped rates are placeholders, so
`MOCK_MODE=0` currently exits with an error by design.

To go live:

1. Put a real `FAL_KEY` in `.env.local`.
2. Replace every `estimatedCentsPerSecond` in `models.ts` with the provider's
   current published rate; set `verifiedAt`.
3. Implement `FalProvider.generate()` (and `HiggsfieldProvider` if you want the
   reference column) against the live API docs. They currently throw on purpose
   — writing them against a guessed payload shape produces code that typechecks
   and then fails _after_ billing for the call.
4. Collect the 10 real business photos. Stock imagery invalidates the run: it is
   already well-lit and well-composed, so it flatters every model and tells you
   nothing about a phone snapshot taken in a dim salon.
5. `npm run bake-off -- --dry-run` and read the projected spend.
6. `MOCK_MODE=0 npm run bake-off`.

Budget per the spec: **$150–250**.

## Why it works this way

**Resumable.** The runner reads `log.jsonl` and skips completed work. An
interrupted run continues instead of restarting — and never pays twice for the
same attempt. It also stops attempting a brief × model pair once one attempt is
accepted.

**Blind grading.** `score.ts` hides model names until every grade is in. You
will have a favourite before you start, and seeing its name is enough to nudge a
3 into a 4. `--review` re-grades with names visible.

**The acceptance bar is not "impressive".** It is the spec's: _would a founder
show this to a paying business?_ That is grade ≥ 4.

**Cost per accepted clip includes failures.** Three attempts for one usable clip
means that clip cost three attempts. Dividing by total attempts instead would
understate real COGS by the retry rate — the exact error that prices a tier
below its own cost.

**The report refuses to lie.** If any figure came from a placeholder rate or a
fixture, the report says so at the top and declines to produce a pricing
recommendation. An estimated COGS table presented as measured is how you set
prices you cannot afford.

## Files

| File           | Role                                                        |
| -------------- | ----------------------------------------------------------- |
| `briefs.ts`    | The 10 briefs + 4 failure probes                            |
| `models.ts`    | Candidate configs, rates, the verified-rates gate           |
| `providers.ts` | `FixtureProvider` (works) + fal/Higgsfield adapters (stubs) |
| `log.ts`       | JSONL attempt log, schema, resume helpers                   |
| `run.ts`       | Matrix runner                                               |
| `score.ts`     | Blind grading                                               |
| `report.ts`    | Generates `docs/bake-off-results.md`                        |

`log.jsonl` and `scores.json` are run artifacts and are not in the repo. **Commit
them after a real run** — they are the evidence behind the report. Do not commit
fixture output; every fixture attempt is marked `mock: true` and the report
flags it, but the cleanest thing is to delete it.

## Acceptance (from the spec)

- [ ] 10 briefs × 4 models attempted and logged
- [ ] Blind grades recorded
- [ ] Report generated with all 5 sections
- [ ] ≥15 hard-limit entries with counter-offers committed
- [ ] Router config agreed by both founders in `docs/HANDOFF.md`
