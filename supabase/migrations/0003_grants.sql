-- Stage 0: explicit table privileges for the `authenticated` role.
--
-- WHY THIS EXISTS
--
-- Row Level Security and SQL privileges are two independent gates, and a row is
-- only reachable when BOTH allow it:
--
--   1. GRANT  — may this role touch this table at all?
--   2. POLICY — which rows within it, and under what conditions?
--
-- 0001 created the tables and their policies but never issued a GRANT. Against
-- a hosted Supabase project that still worked, because Supabase ships default
-- privileges on the `public` schema that automatically grant `anon` and
-- `authenticated` on newly created tables. Against a database built from these
-- migrations alone — `supabase start` locally, or CI — those defaults are not
-- guaranteed to apply, and every query failed with:
--
--   permission denied for table businesses
--
-- Depending on an implicit default that differs between environments is the
-- bug. These grants make the requirement explicit and portable, so the schema
-- behaves identically wherever it is applied.
--
-- LEAST PRIVILEGE
--
-- Each grant below is the narrowest set matching the policies in 0001. Where
-- 0001 deliberately omits a policy, no privilege is granted here either, so the
-- two layers agree instead of one silently over-permitting:
--
--   * no DELETE anywhere      — nothing in Stage 0 may delete customer rows
--   * no write on internal_roles — only the service role may grant operator
--                                  access; this is the control that stops a
--                                  customer promoting themselves
--
-- `anon` is granted nothing at all: every policy in 0001 is `to authenticated`,
-- so an unauthenticated client has no reason to reach these tables.

grant usage on schema public to authenticated;

-- Matches profiles_select_own / profiles_insert_own / profiles_update_own.
grant select, insert, update on public.profiles to authenticated;

-- Matches businesses_select_member_or_internal / _insert_own / _update_owner.
grant select, insert, update on public.businesses to authenticated;

-- Matches business_members_select_member / _insert_owner_or_bootstrap.
-- No UPDATE: 0001 has no update policy, member role changes are post-Stage 0.
grant select, insert on public.business_members to authenticated;

-- Matches internal_roles_select_internal, which further restricts visibility to
-- internal users. SELECT only — see the note above.
grant select on public.internal_roles to authenticated;
