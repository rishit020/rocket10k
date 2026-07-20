# Stage 5: Targeted Automation

## Objective

Automate one repeated manual step that materially improves delivery speed, quality, cost, or operator capacity.

Do not automate multiple workflows in this stage.

## Selection rule

Choose the automation target using pilot evidence. Rank candidates by:

1. customer impact
2. operator time saved
3. frequency
4. direct cost
5. technical reliability
6. ability to retain a manual fallback

Examples include:

- caption and hook drafting
- website-to-brand-profile extraction
- one promotional-image workflow
- one image-to-video workflow

## Required design before implementation

Document:

- exact input
- exact output
- provider and model
- expected direct cost
- timeout behavior
- retry policy
- failure states
- authenticity constraints
- operator fallback
- customer-visible behavior
- data retained for measurement

## Minimum technical requirements

- one provider for the selected workflow
- server-side provider call
- typed request and response validation
- cost stored in integer cents
- latency stored in milliseconds
- success or failure recorded
- output linked to the request and versioned where applicable
- explicit manual fallback
- no provider key in client code
- no general routing platform

If the workflow takes longer than a safe web request, add the smallest reliable background-job mechanism. Do not add one preemptively.

## Quality and authenticity

- Generated representational content must use authentic assets.
- Decorative generation must not create a misleading factual claim.
- Operators remain responsible for review during this stage.
- Do not automatically deliver unreviewed generated content to customers.

## Validation

Measure before and after:

- operator minutes
- direct cost
- turnaround time
- revision rate
- approval rate
- failure rate

## Acceptance criteria

- [ ] The selected workflow is justified by pilot data.
- [ ] One provider and one narrow workflow are implemented.
- [ ] Inputs and outputs are validated.
- [ ] Every paid call is costed and logged.
- [ ] Failures are visible and recoverable.
- [ ] A manual fallback remains available.
- [ ] Generated output is reviewed by an operator before customer delivery.
- [ ] The workflow reduces time, cost, or failure burden in measured use.
- [ ] Type checking, linting, tests, and production build pass.
- [ ] `docs/HANDOFF.md` is updated with measured results.

## Exit condition

Stage 5 is complete only when the automation improves a measured operational constraint without breaking the customer workflow or authenticity policy.
