-- Stage 0: explicit table privileges for the `service_role`.
--
-- Companion to 0003, which granted `authenticated` but not `service_role`.
--
-- Same root cause, second role: a hosted Supabase project grants `service_role`
-- on new `public` tables through default privileges, so this gap was invisible
-- there. A database built from these migrations alone did not, and the first
-- from-scratch CI run failed with:
--
--   business cleanup failed: permission denied for table businesses
--
-- `service_role` is the privileged server-side identity. It carries BYPASSRLS,
-- so policies do not apply to it — but BYPASSRLS only skips the row filter, it
-- does NOT confer table privileges. Both gates still have to be satisfied,
-- which is exactly the distinction 0003 documents.
--
-- Unlike `authenticated`, `service_role` gets full DML including DELETE. That
-- is deliberate and is not a contradiction of the no-delete design:
--
--   * customers still cannot delete anything — 0003 grants them no DELETE and
--     0001 gives them no delete policy
--   * the service role is how an operator, a support action, or a test fixture
--     removes data, and it is reachable only from server-side code holding the
--     service-role key (CLAUDE.md rule 7)
--
-- The `business-assets` bucket is a separate matter: nothing, including the
-- service role, should routinely delete an original upload (CLAUDE.md rule 6).
-- That remains enforced by the absence of a delete policy in 0002.

grant usage on schema public to service_role;

grant all privileges on public.profiles         to service_role;
grant all privileges on public.businesses       to service_role;
grant all privileges on public.business_members to service_role;
grant all privileges on public.internal_roles   to service_role;

-- The SECURITY DEFINER helpers are called from policy bodies during any query
-- these roles make. 0001 granted execute to `authenticated` only; a
-- service-role query that touches a policied table needs it too.
grant execute on function public.is_business_member(uuid)  to service_role;
grant execute on function public.is_business_owner(uuid)   to service_role;
grant execute on function public.is_business_creator(uuid) to service_role;
grant execute on function public.is_internal()             to service_role;
