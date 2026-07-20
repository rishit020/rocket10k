# Stage 4: First Real-Business Pilot

## Objective

Validate the complete operator-assisted workflow with real business behavior before building generation automation.

This is an execution and product-learning stage. Code changes should address observed blockers, not speculative improvements.

## Pilot setup

Start with one business, then expand gradually toward approximately ten free pilot businesses.

For each business:

1. create or help create the account
2. complete onboarding
3. confirm the brand profile
4. upload authentic assets
5. submit at least one request through Create Mode
6. fulfill it through the operator queue
7. deliver the output through Rocket
8. collect approval or revision
9. record download and repeat usage

## Required measurement

Ensure the product or operator process records:

- onboarding completion
- first asset upload
- first submitted request
- first delivered output
- first approval
- time to first approved output
- operator minutes
- direct production cost
- number of output versions
- revision requested or not
- download
- repeat request

Use activity events and existing fields where possible. Do not build a large analytics system.

## Required product work

Only make changes supported by pilot evidence, such as:

- clearer form labels
- improved empty states
- simpler onboarding
- better asset selection
- clearer request statuses
- operator queue filtering
- safer upload behavior
- corrected authorization bugs
- stronger error recovery

## Manual operations log

Maintain a simple internal record for recurring operator steps:

- step name
- frequency
- average time
- tool used
- direct cost
- failure modes
- whether the step could be standardized

This record may live in a small internal table, a structured document, or an exported report. Choose the smallest option that remains reliable.

## Non-goals

Do not use the pilot as permission to build:

- a general AI pipeline
- multiple model integrations
- Autopilot
- scheduling
- broad analytics
- elaborate design polish

## Acceptance criteria

- [ ] At least one real business completes onboarding.
- [ ] The business uploads authentic assets.
- [ ] The business submits a request through Rocket.
- [ ] An operator fulfills and delivers it through Rocket.
- [ ] The business approves or requests a revision through Rocket.
- [ ] The operator records time and direct cost.
- [ ] Major workflow friction is documented.
- [ ] Blocking bugs are fixed and validated.
- [ ] At least one business submits a second request, or the reason it did not is documented.
- [ ] Repeated manual steps are ranked by frequency, cost, and customer impact.
- [ ] `docs/HANDOFF.md` identifies the single best candidate for Stage 5 automation.

## Exit condition

Stage 4 is complete when the team has real evidence about how customers and operators use the complete workflow. The next automation decision must come from that evidence.
