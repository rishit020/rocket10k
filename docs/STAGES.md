# Rocket Build Stages

## How to use this plan

Build one stage at a time. Do not begin the next stage until the current stage acceptance criteria pass or the unresolved blocker is explicitly recorded in `docs/HANDOFF.md`.

Each stage should produce a reviewable, working increment. Avoid parallel work that changes the same schema, contracts, or core files.

| Stage | Name                           | Primary outcome                                                               |
| ----- | ------------------------------ | ----------------------------------------------------------------------------- |
| 0     | Foundation                     | Secure, tested application scaffold                                           |
| 1     | Onboarding and assets          | A business can create its profile and upload assets                           |
| 2     | Create Mode and operator queue | A customer can submit a request and an operator can manage it                 |
| 3     | Delivery, review, and approval | An operator can deliver output and a customer can approve or request revision |
| 4     | First real-business pilot      | The complete workflow is validated with real usage                            |
| 5     | Targeted automation            | Automate the first repeated, costly manual step                               |
| 6     | Paid pilot                     | Add basic billing only when a customer is ready to pay                        |

## Stage 0: Foundation

Detailed specification: `docs/stages/stage-0.md`

Build:

- Next.js application
- TypeScript strict mode
- Tailwind
- Supabase clients
- authentication
- initial database schema
- Row Level Security
- private storage
- minimal authenticated application shell
- operator authorization foundation
- tests and CI

Do not build product generation features.

## Stage 1: Onboarding and assets

Detailed specification: `docs/stages/stage-1.md`

Build:

- business workspace creation
- editable onboarding
- editable brand profile
- private asset upload
- asset library
- authorization and validation tests

## Stage 2: Create Mode and operator queue

Detailed specification: `docs/stages/stage-2.md`

Build:

- request form
- asset selection
- request state machine
- customer request list and detail page
- internal operator queue
- internal notes
- cost and operator-time fields

## Stage 3: Delivery, review, and approval

Detailed specification: `docs/stages/stage-3.md`

Build:

- versioned output upload
- secure output preview
- caption and hook fields
- one standard revision request
- approval
- secure download
- content history
- activity timeline

At the end of Stage 3, Rocket has a usable operator-assisted product.

## Stage 4: First real-business pilot

Detailed specification: `docs/stages/stage-4.md`

Use the product with at least one real business before building generation automation.

Measure:

- onboarding friction
- asset availability
- request clarity
- turnaround time
- operator minutes
- production cost
- approval and revision behavior
- repeat demand

Fix workflow blockers before adding large systems.

## Stage 5: Targeted automation

Detailed specification: `docs/stages/stage-5.md`

Choose one repeated manual step from pilot evidence. Examples:

- caption and hook drafting
- brand-profile extraction from a website
- a single image-generation workflow
- a single image-to-video workflow

Do not build a general multi-provider platform. Implement one narrow workflow with cost logging, failure handling, and a manual fallback.

## Stage 6: Paid pilot

Detailed specification: `docs/stages/stage-6.md`

Only begin when at least one business has used the complete workflow and is ready to continue on a paid basis.

Build only the minimum billing capability required to collect payment and enforce the agreed package.

## Deferred roadmap

Autopilot, scheduling, publishing, complex analytics, multi-provider routing, automated visual QC, and broad model infrastructure remain deferred until the evidence gates in `docs/ARCHITECTURE-FUTURE.md` are satisfied.
