-- Stage 0: initial schema, authorization helpers, and RLS policies.
-- Source of truth: docs/stages/stage-0.md sections 4-5, CLAUDE.md rules 6-8.

-- =============================================================================
-- 1. Shared trigger function: keep `updated_at` current on every row change.
-- =============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- 2. Tables
-- =============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text null,
  industry text null,
  location text null,
  primary_platform text null,
  products_services text null,
  primary_goal text null,
  -- Deliberately NOT `on delete cascade`: deleting a user's auth row must never silently delete
  -- an entire business (and its members' access, assets, and future content). `restrict` forces
  -- an explicit reassignment or business deletion before the creator's auth row can be removed,
  -- which is the safer failure mode for a record this consequential. Default `no action` would
  -- behave the same at commit time; `restrict` is written explicitly so the intent is visible.
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_members (
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);

create table if not exists public.internal_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('operator', 'admin')),
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 3. updated_at triggers
-- =============================================================================

create or replace trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create or replace trigger set_businesses_updated_at
before update on public.businesses
for each row
execute function public.set_updated_at();

-- `businesses.created_by` is immutable after insert.
--
-- An RLS WITH CHECK clause cannot enforce this: it only sees the proposed NEW row, never OLD, so
-- it has no way to tell that a column changed. Without this trigger an owner could run
-- `update businesses set created_by = <someone else>` — which passes the owner-only update policy
-- — and thereby hand that user the `is_business_creator()` bootstrap path on a business they never
-- created. A trigger is the only place the old value is available.
create or replace function public.prevent_created_by_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.created_by is distinct from old.created_by then
    raise exception 'businesses.created_by is immutable';
  end if;
  return new;
end;
$$;

create or replace trigger businesses_created_by_immutable
before update on public.businesses
for each row
execute function public.prevent_created_by_change();

-- =============================================================================
-- 4. Indexes for actual access patterns
-- =============================================================================

-- Supports "which businesses does this user belong to" (dashboard/business-switcher) queries
-- that filter by user_id alone. The composite PK (business_id, user_id) does not serve this,
-- since business_id is the leading column and user_id-only lookups can't use it.
create index if not exists idx_business_members_user_id on public.business_members (user_id);

-- Supports "which businesses did this user create" queries, and the business_members bootstrap
-- insert-policy check below, both of which filter businesses by created_by.
create index if not exists idx_businesses_created_by on public.businesses (created_by);

-- No index added on business_members(business_id) alone: the composite PK (business_id, user_id)
-- already serves any lookup that starts from business_id (membership checks, member listings).

-- =============================================================================
-- 5. RLS helper functions
--
-- Both functions exist SPECIFICALLY to break policy recursion: a policy on `businesses` that
-- selects from `business_members`, whose own policy selects from `businesses`, is a mutual
-- recursion Postgres cannot evaluate ("infinite recursion detected in policy for relation").
-- SECURITY DEFINER makes the function body run with the function owner's privileges, which
-- bypasses RLS entirely inside the function (table owners are exempt from RLS by default), so
-- calling these from a policy never re-triggers RLS evaluation on the table they query.
-- =============================================================================

create or replace function public.is_business_member(p_business_id uuid)
returns boolean
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  return exists (
    select 1
    from public.business_members
    where business_id = p_business_id
      and user_id = auth.uid()
  );
end;
$$;

create or replace function public.is_internal()
returns boolean
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  return exists (
    select 1
    from public.internal_roles
    where user_id = auth.uid()
  );
end;
$$;

create or replace function public.is_business_owner(p_business_id uuid)
returns boolean
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  return exists (
    select 1
    from public.business_members
    where business_id = p_business_id
      and user_id = auth.uid()
      and role = 'owner'
  );
end;
$$;

-- Used only by the business_members bootstrap insert path. A helper rather than an inline
-- subquery so that NO policy body in this file queries an RLS-protected table directly — that
-- invariant is what makes recursion impossible to reintroduce by accident.
create or replace function public.is_business_creator(p_business_id uuid)
returns boolean
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  return exists (
    select 1
    from public.businesses
    where id = p_business_id
      and created_by = auth.uid()
  );
end;
$$;

revoke execute on function public.is_business_member(uuid) from public, anon;
grant execute on function public.is_business_member(uuid) to authenticated;

revoke execute on function public.is_internal() from public, anon;
grant execute on function public.is_internal() to authenticated;

revoke execute on function public.is_business_owner(uuid) from public, anon;
grant execute on function public.is_business_owner(uuid) to authenticated;

revoke execute on function public.is_business_creator(uuid) from public, anon;
grant execute on function public.is_business_creator(uuid) to authenticated;

-- =============================================================================
-- 6. Row Level Security
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.internal_roles enable row level security;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

-- Prevents any user from reading another user's profile (horizontal privilege escalation).
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (id = (select auth.uid()));

-- Prevents a user from editing someone else's profile fields.
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Prevents a user from creating a profile row under another user's id (impersonation).
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
to authenticated
with check (id = (select auth.uid()));

-- No delete policy: RLS default-deny blocks profile deletion for every client role. Profile
-- lifecycle is handled by the `on delete cascade` from auth.users, not a user-facing action.

-- ---------------------------------------------------------------------------
-- businesses
-- ---------------------------------------------------------------------------

-- Prevents customer A from reading customer B's business — the core tenant-isolation boundary.
-- `created_by = auth.uid()` is included so the creator can see their own just-created business
-- row in the brief window before their business_members owner row exists. That visibility is
-- what makes the business_members bootstrap insert policy below solvable (see its comment) —
-- without it, the bootstrap check's subquery on `businesses` would see zero rows and no business
-- could ever get its first owner.
drop policy if exists "businesses_select_member_or_internal" on public.businesses;
create policy "businesses_select_member_or_internal"
on public.businesses for select
to authenticated
using (
  public.is_business_member(id)
  or public.is_internal()
  or created_by = (select auth.uid())
);

-- Prevents a user from creating a business attributed to someone else.
drop policy if exists "businesses_insert_own" on public.businesses;
create policy "businesses_insert_own"
on public.businesses for insert
to authenticated
with check (created_by = (select auth.uid()));

-- Prevents a non-owner member (or an outsider) from editing business details; only that
-- business's own owner(s) can update it. Goes through the SECURITY DEFINER helper rather than an
-- inline subquery on business_members, so this policy never triggers RLS evaluation on another
-- table and cannot participate in a policy cycle.
-- WITH CHECK repeats the condition so an owner cannot reassign the row to a business they do not
-- own; USING alone governs which rows are visible to update, not what they may become.
drop policy if exists "businesses_update_owner" on public.businesses;
create policy "businesses_update_owner"
on public.businesses for update
to authenticated
using (public.is_business_owner(id))
with check (public.is_business_owner(id));

-- No delete policy: RLS default-deny blocks business deletion for every client role at Stage 0.

-- ---------------------------------------------------------------------------
-- business_members
-- ---------------------------------------------------------------------------

-- Prevents customer A from discovering who belongs to customer B's business. Uses the
-- SECURITY DEFINER helper rather than a self-referencing subquery on business_members, because a
-- policy that queries its own table directly (e.g. `business_id in (select business_id from
-- business_members where user_id = auth.uid())`) causes Postgres to raise "infinite recursion
-- detected in policy for relation business_members" — the helper's RLS bypass is what avoids that.
drop policy if exists "business_members_select_member" on public.business_members;
create policy "business_members_select_member"
on public.business_members for select
to authenticated
using (public.is_business_member(business_id));

-- Allows exactly two safe paths to insert a row, and nothing else:
--   1) Bootstrap: the business's own creator inserting their first 'owner' row for it. Without
--      this path, no business could ever get its first member, since path (2) requires an owner
--      row to already exist — a chicken-and-egg. Solved by checking businesses.created_by
--      directly instead of business_members: the businesses SELECT policy above lets the creator
--      see their own business row even before any membership row exists, so this subquery
--      resolves correctly on the very first insert.
--   2) An existing owner adding another member (or re-adding themselves).
-- Both paths go through SECURITY DEFINER helpers rather than inline subqueries. A policy on
-- business_members whose body selects from business_members is the exact shape that raises
-- "infinite recursion detected in policy for relation business_members"; routing through a helper
-- that bypasses RLS removes the possibility entirely.
-- Prevents an outsider or a non-owner member from planting arbitrary rows — i.e. self-granting
-- 'owner' on a business they don't own, or adding uninvited users to a business.
drop policy if exists "business_members_insert_owner_or_bootstrap" on public.business_members;
create policy "business_members_insert_owner_or_bootstrap"
on public.business_members for insert
to authenticated
with check (
  (
    user_id = (select auth.uid())
    and role = 'owner'
    and public.is_business_creator(business_id)
  )
  or public.is_business_owner(business_id)
);

-- No update/delete policy: member-role changes and removal are deferred past Stage 0 (see
-- docs/stages/stage-0.md non-goals). RLS default-deny blocks both for every client role.

-- ---------------------------------------------------------------------------
-- internal_roles
-- ---------------------------------------------------------------------------

-- Prevents a normal customer from reading who the internal operators/admins are.
drop policy if exists "internal_roles_select_internal" on public.internal_roles;
create policy "internal_roles_select_internal"
on public.internal_roles for select
to authenticated
using (public.is_internal());

-- INTENTIONAL: no insert/update/delete policy exists on internal_roles for any client role.
-- RLS default-deny means an operation with no matching policy is rejected outright, so this
-- table can only ever be written by the service role (which bypasses RLS entirely). This is the
-- exact control that stops a customer from granting themselves operator/admin status. Do not add
-- a customer-facing write policy here without a deliberate, separately reviewed reason.
