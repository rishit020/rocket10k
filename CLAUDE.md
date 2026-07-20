# CLAUDE.md

## Project

Rocket is an AI-powered social media content SaaS for small businesses.

The long-term product is an AI social media employee. The immediate goal is much smaller: ship an operator-assisted product that lets a real business complete this workflow:

1. Create an account.
2. Create a business workspace.
3. Confirm a brand profile.
4. Upload business assets.
5. Submit a content request.
6. Receive a finished image or short video from an internal operator.
7. Approve it, request one revision, or download it.

This complete workflow matters more than model novelty, automation, visual polish, or feature count.

## Source of truth

Read these files in order before meaningful work:

1. `docs/HANDOFF.md`
2. `docs/PRD.md`
3. `docs/STAGES.md`
4. The active stage file under `docs/stages/`
5. `docs/ARCHITECTURE-FUTURE.md` only when evaluating deferred systems

When documents conflict, follow this priority:

1. The active stage acceptance criteria
2. `docs/PRD.md`
3. `docs/STAGES.md`
4. `docs/ARCHITECTURE-FUTURE.md`

Do not silently expand scope. Flag conflicts before implementation.

## Current product strategy

Rocket is horizontal software sold through narrow vertical campaigns. Build one reusable product, but onboard and sell to one business category at a time.

The current version is operator-assisted SaaS. Customers use a standardized product workflow. Founders may manually create, repair, or upload outputs behind the scenes. Manual work is acceptable when it helps Rocket ship and learn. Open-ended agency work is not.

## Non-negotiable product rules

1. Complete the core loop before adding adjacent features.
2. Use authentic business assets whenever content represents a real product, service, person, location, result, or inventory item.
3. Decorative backgrounds, typography, transitions, effects, and abstract visual elements may be generated when they do not create a misleading factual claim.
4. Do not fabricate testimonials, customers, services, products, transformations, or business outcomes.
5. Hide model and infrastructure complexity from customers.
6. Preserve original uploaded assets. Never overwrite an original object.
7. Keep secrets and provider keys server-side.
8. Enforce authorization in the database with Row Level Security, not only in the UI.
9. Use typed validation at system boundaries.
10. Never claim completion if type checks, linting, tests, migrations, or builds fail.

## Immediate technical stack

Use the smallest reliable stack that supports the current milestone:

- Next.js App Router
- TypeScript with strict mode
- Tailwind CSS
- Supabase Auth
- Supabase Postgres
- Supabase Storage
- Zod
- A lightweight test setup appropriate for the code being added
- GitHub Actions for type checking, linting, tests, and build validation
- Vercel for deployment when the application is ready

Do not introduce Inngest, Remotion, Stripe, Cloudflare R2, Redis, a separate backend service, vector databases, or multiple model providers during the operator-assisted stages unless the active stage explicitly requires them.

## Engineering standards

### Scope

- Choose the smallest implementation that satisfies the active stage.
- Do not create speculative abstractions.
- Do not add empty folders for future systems.
- Do not refactor unrelated working code.
- Preserve working behavior unless the stage requires a change.

### Architecture

- Prefer server-side operations for privileged data access.
- Keep domain logic out of React components where practical.
- Put shared validation schemas in a clear shared module.
- Keep database access centralized enough to audit authorization and error handling.
- Store object paths or keys in the database, not expiring signed URLs.
- Use integer cents for costs and integer minutes or milliseconds for measured durations.

### Security

- Enable Row Level Security on every customer-data table.
- Write and test policies for customer access and internal operator access.
- Never use a service-role key in client-side code.
- Validate uploads by type and size.
- Generate short-lived signed URLs for private assets.
- Treat internal operator routes as privileged surfaces.

### User experience

Every implemented screen must handle:

- loading
- empty state
- validation errors
- permission errors
- server errors
- success confirmation

Use clear language for non-technical small-business owners.

### Testing and validation

For every stage:

1. Add or update tests for meaningful behavior.
2. Run database migrations locally or in the configured development project.
3. Run type checking.
4. Run linting.
5. Run tests.
6. Run the production build.
7. Record any unresolved failure in `docs/HANDOFF.md`.

Tests should prioritize authorization, state transitions, validation, and the core user flow.

## Git workflow

- Work on one stage or one coherent task at a time.
- Use a descriptive branch name such as `stage-0-foundation`.
- Keep commits focused.
- Do not commit secrets, `.env.local`, generated credentials, or private customer assets.
- Before merging, ensure required checks pass.
- Update `docs/HANDOFF.md` at the end of a meaningful work session.

## Session protocol

At the start of each Claude Code session:

1. Inspect the repository.
2. Read `docs/HANDOFF.md`.
3. Read the active stage file.
4. Restate the objective and acceptance criteria.
5. Identify the smallest implementation.
6. List major files and schema changes before editing.

At the end of each session:

1. Run all validation commands.
2. Summarize exactly what changed.
3. State which acceptance criteria passed or failed.
4. Record blockers and the next concrete task in `docs/HANDOFF.md`.

## Deferred systems

The following are intentionally deferred until customer evidence justifies them:

- automated image and video generation pipelines
- multi-provider routing
- background job orchestration
- automated visual quality control
- Remotion video assembly
- subscriptions and usage credits
- social scheduling and publishing
- Autopilot weekly planning
- advanced analytics
- competitor intelligence
- complex ROI attribution

Do not implement a deferred system merely because it appears in the long-term architecture document. The evidence gate in `docs/ARCHITECTURE-FUTURE.md` must be met first.
