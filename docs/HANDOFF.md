# Rocket Handoff

Keep this document brief. Git contains history. This file records only the state required for the next working session.

## Current stage

- Active stage: Stage 0, Foundation — **complete and verified against a live Supabase project**
- Branch: none; git is not initialized in this working copy
- Last completed stage: Stage 0
- Main branch status: not yet initialized

## Supabase project

|             |                                                                                                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Org         | `Rocket` (`pqcttmbogivgtfktyenn`) — created solo-owner; the pre-existing org was blocked by a co-owner's free-tier cap                                                                      |
| Project ref | `mpxldfihjjrecmrvmjke`                                                                                                                                                                      |
| URL         | `https://mpxldfihjjrecmrvmjke.supabase.co`                                                                                                                                                  |
| Region      | East US (North Virginia)                                                                                                                                                                    |
| Credentials | `.env.local` (mode 600, gitignored) — URL, anon key, service-role key only.                                                                                                                 |
| DB password | **Unknown / not stored.** Nothing in Stage 0 needs it; the app authenticates with API keys. If you need direct `psql` access, reset it under Settings → Database → Reset database password. |

## Current objective

Stage 0 is built. The next objective is Stage 1 (`docs/stages/stage-1.md`): business workspace creation, editable onboarding, editable brand profile, private asset upload, asset library.

## Completed in the last session

Application scaffold in the repository root (no nested app directory):

- Next.js 16.2 App Router, TypeScript strict, Tailwind CSS v4, `@/*` import alias
- Scripts: `dev`, `build`, `start`, `typecheck`, `lint`, `format`, `format:check`, `test`
- No starter pages or demo assets retained

Environment and Supabase clients:

- `lib/env.ts` — Zod-validated public env, safe in the browser
- `lib/env.server.ts` — service-role key, guarded by `import "server-only"` so a client import is a build failure, not a silent leak. Read lazily so `next build` works without it.
- `lib/supabase/client.ts` (browser), `server.ts` (RSC/actions), `middleware.ts` (session refresh) — all anon-key, all subject to RLS

Authentication (email + password):

- `/signup`, `/login`, sign-out server action, `proxy.ts` route protection
- Server actions validate with Zod (`contracts/auth.ts`) before touching Supabase
- Sign-in failures return one generic message so accounts cannot be enumerated
- `safeNextPath()` rejects absolute and protocol-relative `?next=` values

Application shell:

- `app/(app)/layout.tsx` with sign-out; Operator link only rendered for internal users
- `/dashboard` and `/operator` placeholders stating the next stage
- Error, not-found, and loading states

Database (`supabase/migrations/`):

- `0001_initial_schema.sql` — `profiles`, `businesses`, `business_members`, `internal_roles`; UUID PKs; FKs with deliberate delete behavior; `updated_at` triggers; indexes on `business_members(user_id)` and `businesses(created_by)`; RLS enabled on all four tables with policies
- `0002_storage.sql` — private `business-assets` bucket, path convention `{business_id}/...`, object policies keyed on the first path segment, no delete policy for anyone

Tests (`tests/`) and CI (`.github/workflows/ci.yml` — typecheck, lint, format, test, build, then test again against built output).

## Validation status

Run locally on 2026-07-20:

| Check                       | Result                                                  |
| --------------------------- | ------------------------------------------------------- |
| `npm run typecheck`         | pass                                                    |
| `npm run lint`              | pass                                                    |
| `npm run format:check`      | pass                                                    |
| `npm test`                  | pass — **34 passed, 0 skipped**                         |
| `npm run build`             | pass                                                    |
| Protected routes signed out | pass — verified live against `next start`               |
| Client bundle secret scan   | pass — no `SUPABASE_SERVICE_ROLE_KEY` in `.next/static` |
| Database migrations applied | **pass — schema confirmed live** (see caveat below)     |
| Row Level Security tests    | **pass — all 8, against the live database**             |
| Auth walkthrough            | **pass — driven through a real browser**                |

Live route check (signed out, real server):

- `GET /dashboard` → 307 to `/login?next=%2Fdashboard`
- `GET /operator` → 307 to `/login?next=%2Foperator`
- `GET /dashboard` with `RSC: 1` → 307, no dashboard content in the body
- `GET /` → 200

Migration caveat, stated precisely: `supabase db push` reported "Remote
database is up to date" rather than applying the two files in front of me, and
`supabase migration list` showed both as already present remotely. The project
was created and auto-linked during setup, and the migrations landed somewhere in
that sequence. **The end state is confirmed correct** (tables, bucket, and
policies all verified below), but a clean from-scratch `db push` has not been
watched end to end. The `rls` CI job does exactly that on a fresh database, so
first CI run is what will prove the migrations apply to an empty project.

Migration files are named `0001_`/`0002_` rather than Supabase's usual
timestamp format. The CLI accepted them, but the ordering column rendered oddly
in `migration list`; consider renaming to timestamps before adding a third.

Database state, confirmed **behaviourally** against the live project. Note the
distinction: no `pg_catalog` query was run (there is no local `psql` and
`supabase db dump` needs Docker), so these are observed outcomes, not catalog
reads. Behaviour is the stronger evidence of the two, but the wording matters.

- All four tables exist; `business-assets` bucket exists with `public = false`
  (queried via the REST API).
- Tenant isolation holds under real evaluation — the 8 RLS tests all pass
  signed in as two separate anon-key users.
- **No policy-recursion error occurred.** This was the main static-review risk;
  the `SECURITY DEFINER` helper design holds when Postgres actually evaluates it.
- Storage isolation verified by a live upload/download probe:

  | Action                             | Result                                          |
  | ---------------------------------- | ----------------------------------------------- |
  | A uploads into own business folder | allowed                                         |
  | B uploads into A's folder          | blocked                                         |
  | B downloads A's object             | blocked                                         |
  | A downloads own object             | allowed                                         |
  | A deletes own object               | blocked — original preserved (CLAUDE.md rule 6) |

Browser walkthrough (dev server against real Supabase) — each of these was
actually driven through the UI:

- sign-up with a 5-char password → "Password must be at least 8 characters."
- sign-up valid → session created → `/dashboard`, email in header, **no
  Operator link**
- wrong password → "That email or password is incorrect." (no enumeration)
- correct password → `/dashboard`
- customer opening `/operator` → "Page not found", no queue content
- after granting `internal_roles` via service role → Operator link appears and
  the queue page renders
- signed-in user opening `/signup` → redirected to `/dashboard`
- sign out → session cleared; `/dashboard` and `/operator` bounce to `/login`
- open-redirect fix confirmed live: `?next=` of `/\evil.example.com`,
  `/<tab>/evil.example.com`, and `//evil.example.com` all render a hidden field
  of `/dashboard`, while `/dashboard/assets` is preserved

All test users and rows created during this were deleted afterwards; the
database is back to 0 users, 0 businesses, 0 internal_roles.

## Code review

An adversarial review was run against the whole of Stage 0. Verdict was
**HOLD** on one 🔴 and two 🟡. All three are fixed:

- 🔴 **CI could never run the RLS tests.** `vitest run` exits 0 for a skipped
  suite exactly as for a passing one, so a green CI check was
  indistinguishable from "tenant isolation was never verified", and no future
  regression to the policies would ever be caught. Fixed by adding a second CI
  job (`rls`) that boots the local Supabase stack via Docker, applies the
  migrations, asserts `storage.objects` has RLS on, runs the suite, and then
  **fails if any test in it skipped**.
- 🟡 **`safeNextPath()` open redirect.** `/\evil.com` and `/<tab>/evil.com`
  both passed the old prefix checks; browsers normalize `\`→`/` and strip
  tab/newline before parsing, turning both into protocol-relative absolute
  URLs. Fixed in `contracts/auth.ts` with tests for each bypass.
- 🟡 **`businesses.created_by` was reassignable by any owner**, which would
  hand the target the `is_business_creator()` bootstrap path. An RLS
  `WITH CHECK` cannot catch this — it never sees the old row — so a
  `businesses_created_by_immutable` trigger now enforces it, with a
  corresponding RLS test.

Remaining 🔵 notes were judged not worth the diff and are recorded here:
`requireUser("/dashboard")` in the app layout hardcodes the redirect target
(cosmetic, `proxy.ts` redirects first); the operator page's own `requireUser`
is redundant with the layout's (kept as defense in depth); `tests/secrets.test.ts`
matches the env var _name_, so it would not catch a hardcoded literal secret
value pasted into a client file.

## Found by executing (not by review)

Applying the migrations and running the suite for real surfaced one defect that
static review had missed:

- **RLS test cleanup leaked a user on every run.** `afterAll` deleted user A
  while A was still `created_by` on a business, and `businesses.created_by` is
  `on delete restrict` — so the delete failed silently and orphan auth users
  accumulated (4 had built up before it was noticed). Fixed by deleting the
  business first and throwing on any cleanup error instead of ignoring it.
  Re-verified: a full suite run now ends with 0 residual users.

- **Failed sign-in clears the email field.** The inputs are uncontrolled, so the
  re-render after a failed server action resets them and the user must retype
  their address. Minor UX defect, not a security issue. Worth fixing when the
  auth screens are next touched — pass the submitted email back in
  `AuthFormState` and set `defaultValue`.

## Project settings changed

- **Authentication → Confirm email: turned OFF.** Sign-up now creates a session
  immediately instead of requiring an email round-trip. This is a development
  convenience — **turn it back ON before any real customer uses this project**,
  or anyone can register with an address they do not control.

Tracked, with the exact steps to reverse it, in
[`docs/PRODUCTION-CHECKLIST.md`](PRODUCTION-CHECKLIST.md). Read that file before
onboarding any real business.

## Not verified — remaining gaps

1. **The `rls` CI job has never executed**, because there is no git remote yet.
   The workflow is written but unproven; expect to debug the YAML on first push.
   This is now the single largest untested piece of Stage 0.
2. **The "confirm your email" sign-up branch is unreachable while confirmation
   is off.** The code path exists and returns the right message, but it has not
   been exercised. It will matter the moment confirmation is turned back on.
3. **No `pg_catalog` inspection was performed** — no local `psql`, and
   `supabase db dump` requires Docker. Policy and `relrowsecurity` state is
   inferred from behaviour, which is strong evidence but not a direct read. If
   you want certainty, run the queries in the Supabase SQL editor.
4. **Only the happy paths of storage were probed.** Malformed object paths (no
   folder segment, non-UUID first segment) rely on
   `storage_object_business_id()` returning null rather than raising; that
   branch has not been hit with real input.

## Decisions not yet reflected elsewhere

- **Email + password, not magic link.** `docs/stages/stage-0.md` suggests
  magic-link/OTP; the task also required distinct sign-up and sign-in pages.
  Password auth is one method, satisfies both, and is testable without an email
  provider configured. Revisit if pilot businesses find passwords a friction point.
- **`internal_roles` was built even though it is not in the PRD's Stage 0
  shortlist.** `docs/stages/stage-0.md` §4 requires it, and "a customer cannot
  reach `/operator`" is untestable without it.
- **`brand_profiles`, `assets`, `content_requests`, `content_request_assets`,
  `content_outputs`, `revision_requests`, and `activity_events` are deliberately
  not created.** They are specified in `docs/PRD.md` §10 and belong to Stages
  1–3. No empty tables or placeholder migrations were added for them.
- **No `components/` directory.** Nothing shared exists yet; `AuthForm` lives
  beside its only consumers in `app/(auth)/`. `CLAUDE.md` forbids empty folders
  for future systems. Create it when a second consumer appears.
- **`proxy.ts`, not `middleware.ts`.** Next.js 16 renamed the convention;
  `middleware.ts` builds with a deprecation warning.
- **All RLS policies route through `SECURITY DEFINER` helpers**
  (`is_business_member`, `is_business_owner`, `is_business_creator`,
  `is_internal`) rather than inline subqueries. No policy body queries an
  RLS-protected table directly. This is what prevents the "infinite recursion
  detected in policy" failure and makes it hard to reintroduce by accident.
- **`internal_roles` has no INSERT/UPDATE/DELETE policy on purpose.** RLS
  default-deny means only the service role can grant operator status. Grant it
  from the Supabase SQL editor — see README.
- **`storage.objects` RLS is not re-enabled by the migration.** Supabase enables
  it by default and `alter table storage.objects` needs ownership the migration
  role may not have; issuing it would abort the whole push.

## Known blockers or risks

- Supabase development project credentials still need to be created and placed
  in `.env.local`. Nothing has been pointed at a real project yet.
- Git is not initialized in this working copy. No commit has been made.
- GitHub repository and branch protection are not configured; CI has never run.
- `npm audit` reports 2 moderate advisories, both from a transitive `postcss`
  inside `next`. The only offered fix downgrades Next.js to v9. Left as-is;
  recheck when Next releases a patched build.
- The `businesses.created_by` FK uses `on delete restrict`, so deleting an auth
  user who created a business will fail until the business is reassigned or
  removed. This is deliberate but will need a real answer in a later stage.

## Exact next task

Stage 0 is done. Before Stage 1:

1. `git init`, commit, push to a private GitHub repo. Confirm both CI jobs pass
   — in particular that `rls` boots the Supabase stack and does **not** report
   skipped tests. That is the first real run of that workflow.
2. Grant yourself an operator role so you can reach `/operator`:
   `insert into internal_roles (user_id, role) values ('<your uuid>', 'admin');`
   from the SQL editor (no client can do this — that is the point).
3. Begin Stage 1 (`docs/stages/stage-1.md`): business workspace creation,
   editable onboarding, brand profile, private asset upload, asset library.

Already done, do not repeat: migrations are applied, email confirmation is off,
and the database is clean (0 users, 0 businesses, 0 internal_roles).

## Schema or contract changes requiring review

- `supabase/migrations/0001_initial_schema.sql` and `0002_storage.sql` are new
  and unexecuted. Review the RLS policies before they touch customer data.
