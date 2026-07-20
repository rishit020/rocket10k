# Rocket

Rocket is an operator-assisted AI social content SaaS for small businesses.

The immediate product objective is the smallest complete workflow:

```text
authenticate -> create workspace -> confirm brand profile -> upload assets -> submit request -> operator fulfills -> customer reviews -> approves or requests one revision -> downloads
```

Stage 0 (the secure foundation) is implemented. The customer content workflow is not — see `docs/STAGES.md`.

## Stack

Next.js 16 (App Router) · TypeScript strict · Tailwind CSS v4 · Supabase (Auth, Postgres, Storage) · Zod · Vitest · GitHub Actions

## Local setup

Requires Node.js 22+ and a Supabase project.

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local` from your Supabase project's API settings:

| Variable                        | Where                                     | Notes                                                                                          |
| ------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Project Settings → API → Project URL      | Public                                                                                         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → anon/public key  | Public                                                                                         |
| `SUPABASE_SERVICE_ROLE_KEY`     | Project Settings → API → service_role key | **Server only.** Bypasses Row Level Security. Never commit it, never paste it anywhere shared. |

Apply the database migrations:

```bash
supabase link --project-ref mpxldfihjjrecmrvmjke
supabase db push
```

Then run the app:

```bash
npm run dev
```

Open http://localhost:3000, create an account, and you land on `/dashboard`.

If your Supabase project has email confirmation enabled (the default), sign-up
tells you to check your email before you can sign in. Turn it off under
Authentication → Providers → Email while developing.

### Granting yourself operator access

`/operator` is only reachable by users with a row in `internal_roles`. That
table has no insert policy by design — a customer cannot grant it to
themselves. Add it from the Supabase SQL editor, which runs as a privileged
role:

```sql
insert into internal_roles (user_id, role)
values ('YOUR_AUTH_USER_UUID', 'admin');
```

## Commands

```bash
npm run dev          # development server
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run format:check # prettier
npm test             # vitest
npm run build        # production build
```

CI runs all of these on pull requests and on `main`.

### Row Level Security tests

`tests/rls.test.ts` exercises the policies against a real Supabase project. It
**skips itself** when credentials are absent, so a green `npm test` on a fresh
checkout does not mean the policies were verified. To actually run it, apply
the migrations and export the three variables from `.env.local` into your
shell before `npm test`.

## Source of truth

- `CLAUDE.md`: engineering operating rules
- `docs/PRD.md`: product requirements
- `docs/STAGES.md`: milestone order
- `docs/stages/stage-0.md`: the implemented stage
- `docs/HANDOFF.md`: current status and next task
- `docs/ARCHITECTURE-FUTURE.md`: deferred systems and evidence gates

Do not add the superseded planning ZIP or the separate research protocol to this repository.
