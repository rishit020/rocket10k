# Stage 0: Foundation

## Objective

Create a secure, maintainable application foundation for Rocket's operator-assisted MVP.

This stage establishes the repository, application shell, authentication, initial schema, authorization model, private storage, test harness, and CI. It does not build the customer content workflow.

## User-visible outcome

A user can:

- open the application
- sign in
- reach a minimal authenticated dashboard shell
- sign out

An approved internal operator can reach a minimal protected operator shell. A normal customer cannot.

## Required implementation

### 1. Application scaffold

- current stable Next.js App Router project
- TypeScript strict mode
- Tailwind CSS
- sensible import aliases
- package scripts for development, type checking, linting, tests, and production build
- no unused starter pages or demo assets

### 2. Supabase integration

Create clear server-side and browser-side Supabase clients appropriate to the framework.

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

The service-role key is server-only. It must never appear in browser bundles.

### 3. Authentication

Implement one low-friction authentication method supported by Supabase. Magic-link or email one-time-password authentication is acceptable for Stage 0.

Required behavior:

- sign-in page
- callback handling where required
- session-aware middleware or equivalent protected-route handling
- authenticated application shell
- sign-out
- friendly error states

Do not add multiple authentication providers unless needed.

### 4. Initial database schema

Use migrations under `supabase/migrations/`.

Required tables:

#### `profiles`

- `id uuid primary key references auth.users(id) on delete cascade`
- `display_name text null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### `businesses`

- `id uuid primary key default gen_random_uuid()`
- `name text not null`
- `website text null`
- `industry text null`
- `location text null`
- `primary_platform text null`
- `products_services text null`
- `primary_goal text null`
- `created_by uuid not null references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

#### `business_members`

- `business_id uuid not null references businesses(id) on delete cascade`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `role text not null check role in ('owner','member')`
- `created_at timestamptz not null default now()`
- composite primary key on `business_id, user_id`

#### `internal_roles`

- `user_id uuid primary key references auth.users(id) on delete cascade`
- `role text not null check role in ('operator','admin')`
- `created_at timestamptz not null default now()`

Create updated-at handling using a small reusable database trigger if appropriate.

Add indexes needed for membership and authorization lookups.

### 5. Row Level Security

Enable Row Level Security on all application tables.

Minimum policy behavior:

- users can read and update their own profile
- users can read businesses where they are members
- business owners can update their own business
- unauthorized users cannot read a business
- only approved operators or administrators can read `internal_roles`
- normal customers cannot grant themselves an internal role

Avoid recursive policies. Use reviewed helper functions only if necessary and safe.

### 6. Private storage

Create a private bucket suitable for customer assets.

At Stage 0, storage may have only foundational helpers and policy tests. Customer upload UI belongs to Stage 1.

Requirements:

- private by default
- path convention designed around `business_id`
- customers can only access objects belonging to businesses they are members of
- operators can access objects needed for fulfillment
- signed URLs are short-lived
- database records will store object paths, not signed URLs

### 7. Application shells

Create minimal routes such as:

- `/login`
- `/dashboard`
- `/operator`

The dashboard and operator routes can contain placeholders that clearly state the next product stage. Do not build speculative navigation.

### 8. Validation and tests

Add a lightweight test setup.

Required tests or equivalent validated checks:

- input validation for authentication-related forms where applicable
- protected route behavior
- customer cannot access operator route
- customer A cannot read customer B's business data
- customer cannot insert or modify `internal_roles`
- environment variable handling does not expose the service-role key

### 9. CI

Add a GitHub Actions workflow that runs on pull requests and main:

- dependency installation
- type checking
- linting
- tests
- production build

Use dependency caching where simple. Do not add deployment automation yet.

## Non-goals

Do not build:

- onboarding forms
- brand profiles
- asset upload UI
- content requests
- output delivery
- AI generation
- background jobs
- billing
- scheduling
- Autopilot

## Acceptance criteria

- [ ] The Next.js application starts locally.
- [ ] TypeScript strict mode is enabled.
- [ ] A user can sign in and sign out.
- [ ] An unauthenticated user cannot access `/dashboard`.
- [ ] A normal customer cannot access `/operator`.
- [ ] Initial migrations apply cleanly.
- [ ] Row Level Security is enabled and tested on all initial tables.
- [ ] Customer A cannot read Customer B's business.
- [ ] A customer cannot assign an internal operator role.
- [ ] The storage bucket is private and has an authorization design ready for Stage 1.
- [ ] `.env.example` contains names only.
- [ ] No secret is committed or included in client-side code.
- [ ] Type checking passes.
- [ ] Linting passes.
- [ ] Tests pass.
- [ ] Production build passes.
- [ ] CI runs the same validation.
- [ ] `docs/HANDOFF.md` is updated.

## Exit condition

Stage 0 is complete only when the secure foundation works and all required validation passes. A visually polished dashboard is not required.
