# Rocket Handoff

Keep this document brief. Git contains history. This file records only the state required for the next working session.

## Current stage

- Active stage: Stage 0, Foundation — **complete, and verified by CI against a database built from scratch**
- Repository: https://github.com/rishit020/rocket (private)
- Branch: `main`
- Last completed stage: Stage 0
- Main branch status: green — both CI jobs passing as of run `29783043418`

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
- `0003_grants.sql` — least-privilege table grants for `authenticated`, mirroring 0001's policies. Nothing for `anon`.
- `0004_service_role_grants.sql` — full DML plus helper-function execute for `service_role`.

Tests (`tests/`) and CI (`.github/workflows/ci.yml`), two jobs:

- **validate** — typecheck, lint, format, test, build, then test again against the built output so the client-bundle secret scan actually runs.
- **rls** — boots the Supabase stack on Docker, applies all migrations to an empty database, asserts `storage.objects` has RLS on, runs the RLS suite, and fails if any test passed=0, failed>0, or skipped>0.

## Validation status

2026-07-20. Local runs plus GitHub Actions run `29783043418`:

| Check                       | Result                                                  |
| --------------------------- | ------------------------------------------------------- |
| `npm run typecheck`         | pass                                                    |
| `npm run lint`              | pass                                                    |
| `npm run format:check`      | pass                                                    |
| `npm test`                  | pass — **34 passed, 0 skipped**                         |
| `npm run build`             | pass                                                    |
| Protected routes signed out | pass — verified live against `next start`               |
| Client bundle secret scan   | pass — no `SUPABASE_SERVICE_ROLE_KEY` in `.next/static` |
| Database migrations applied | **pass — all 4 applied to an empty database in CI**     |
| Row Level Security tests    | **pass — 8 passed, 0 failed, 0 skipped, in CI**         |
| Auth walkthrough            | **pass — driven through a real browser**                |
| GitHub Actions, both jobs   | **pass — run `29783043418`**                            |

Live route check (signed out, real server):

- `GET /dashboard` → 307 to `/login?next=%2Fdashboard`
- `GET /operator` → 307 to `/login?next=%2Foperator`
- `GET /dashboard` with `RSC: 1` → 307, no dashboard content in the body
- `GET /` → 200

**Migrations now proven from scratch.** The earlier caveat (that `db push`
reported "up to date" without applying anything observable) is resolved. CI run
`29783043418` built an empty Postgres and applied all four in order:

```
Applying migration 0001_initial_schema.sql...
Applying migration 0002_storage.sql...
Applying migration 0003_grants.sql...
Applying migration 0004_service_role_grants.sql...
```

then ran the 8 RLS tests against it: `passed=8 failed=0 skipped=0`.

CI also performs the one `pg_catalog` read that was previously impossible
locally (no Docker, no `psql`), and it passes:
`storage.objects relrowsecurity = t`. That confirms RLS is genuinely enabled on
the storage table, which 0002 deliberately does not try to enable itself.

Migration files are named `0001_`–`0004_` rather than Supabase's usual timestamp
format. The CLI accepts them and applies them in the right order, but the
ordering column renders oddly in `migration list`; consider timestamps for
Stage 1's migrations.

Database state, confirmed behaviourally against the live project:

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
  **fails if any test in it skipped**. That job has since run green, and it is
  what caught the missing-GRANT defect below — the review's most valuable
  finding by a distance.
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

### The schema was not portable — missing GRANTs (caught only by CI)

The most important defect in Stage 0, and neither static review nor the hosted
project could have found it. It took two CI runs to fully clear.

**Row Level Security and SQL privileges are independent gates.** A row is
reachable only when both allow it: a `GRANT` decides whether a role may touch
the table at all, a policy decides which rows. `0001` created every table and
policy but issued no `GRANT`.

Against the hosted Supabase project this still worked, because Supabase ships
default privileges on `public` that auto-grant `anon`, `authenticated`, and
`service_role` on newly created tables. Every local check passed. Against a
database built from these migrations alone, nothing was granted:

- run 1 → `permission denied for table businesses` (role `authenticated`) → `0003`
- run 2 → `business cleanup failed: permission denied for table businesses`
  (role `service_role`) → `0004`

The second is the subtler one: `service_role` carries BYPASSRLS, which is easy
to read as "has full access". It does not — BYPASSRLS skips the _row filter_
only, and confers no table privilege.

**The lesson worth carrying into Stage 1:** the hosted project silently
compensates for a missing grant, so a migration can be broken and every local
signal still green. Any new table needs an explicit grant in the same migration,
and CI's from-scratch apply is the only thing that will tell you otherwise.

Grants are least-privilege and mirror the policies: no DELETE for
`authenticated` anywhere, no write on `internal_roles`, nothing at all for
`anon`.

### Smaller findings

Applying the migrations and running the suite for real surfaced these too:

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

Both previous blocking gaps are now closed: CI has run, and the migrations have
been proven against an empty database. What remains is minor and none of it
blocks Stage 1.

1. **The "confirm your email" sign-up branch is unreachable while confirmation
   is off.** The code path exists and returns the right message, but it has not
   been exercised. It becomes live the moment confirmation is turned back on —
   see `docs/PRODUCTION-CHECKLIST.md`.
2. **Storage policies were probed only on well-formed paths.** Malformed object
   keys (no folder segment, non-UUID first segment) rely on
   `storage_object_business_id()` returning null rather than raising. The
   defensive branch is written and commented but has not been hit with real
   input. Worth a test in Stage 1, when there is an upload path.
3. **Policy definitions have not been read from `pg_catalog`.** CI reads
   `relrowsecurity` for `storage.objects` only. The four public tables are
   verified behaviourally — 8 RLS tests on a from-scratch database — which is
   strong evidence, but nobody has diffed the live policy list against 0001.
4. **Only one CI run has been green.** The workflow needed two fixes to get
   there; treat it as young. In particular, `supabase/setup-cli@v1` emits a
   Node 20 deprecation warning that will eventually become an error.
5. **No branch protection on `main`.** Anyone with write access can push
   straight past CI. Worth enabling "require status checks" now that both jobs
   are known-green.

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

No blockers. Open risks:

- **Email confirmation is OFF.** The one item that must not reach production
  unnoticed. Tracked in `docs/PRODUCTION-CHECKLIST.md`.
- `npm audit` reports 2 moderate advisories, both from a transitive `postcss`
  inside `next`. The only offered fix downgrades Next.js to v9. Left as-is;
  recheck when Next releases a patched build.
- The `businesses.created_by` FK uses `on delete restrict`, so deleting an auth
  user who created a business will fail until the business is reassigned or
  removed. Deliberate, but account deletion needs a real answer before pilot.
- The Supabase project is on the **Free** plan with a spend cap. Fine for a
  pilot; understand the quota before real customer assets land.
- Local Supabase CLI is v2.98.2 (latest v2.109.1). CI pins `latest`, so the two
  can drift. Not currently causing trouble.

## Exact next task

Stage 0 is complete. Begin Stage 1 (`docs/stages/stage-1.md`): business
workspace creation, editable onboarding, editable brand profile, private asset
upload, asset library.

Carry these forward into Stage 1:

1. **Every new table needs an explicit `GRANT` in the same migration** —
   `authenticated` scoped to what its policies allow, `service_role` full DML.
   The hosted project hides a missing grant; only CI's from-scratch apply
   catches it. See "Found by executing" above.
2. **Every new customer-data table needs RLS plus a test in `tests/rls.test.ts`
   proving cross-business access is blocked.** An unprotected table is the most
   likely way this product leaks one customer's data to another.
3. Stage 1 is where the storage policies finally get real upload/download
   coverage, including malformed paths (gap 2 above).

Optional housekeeping: enable branch protection on `main` requiring both CI
jobs, and grant yourself an operator role to reach `/operator`:
`insert into internal_roles (user_id, role) values ('<your uuid>', 'admin');`
from the SQL editor — no client can do this, which is the point.

Already done, do not repeat: migrations applied (remote and CI), email
confirmation off, duplicate org deleted, repo pushed, both CI jobs green,
database clean (0 users, 0 businesses, 0 internal_roles).

## Schema or contract changes requiring review

- `supabase/migrations/0001_initial_schema.sql` and `0002_storage.sql` are new
  and unexecuted. Review the RLS policies before they touch customer data.
