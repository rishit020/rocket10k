# Production Checklist

Things that are deliberately set to development-friendly values and **must** be
changed before a real customer touches Rocket. Check this file at the end of
every stage, and before any pilot onboarding.

## Blocking — do not onboard a real business until these are done

### 1. Re-enable email confirmation

**Status: currently OFF. This is the one that matters.**

Stage 0 turned off Authentication → Sign In / Providers → **Confirm email** in
the Supabase project so sign-up could be tested without an email round-trip.

While it is off, anyone can register using an email address they do not own.
That means a stranger can create an account under a real business owner's
address, and — once Stage 1 ships — that account becomes the owner of a
business workspace.

To fix:

1. Supabase dashboard → project `rocket` → Authentication → Sign In / Providers
2. Turn **Confirm email** back ON, save.
3. Verify the sign-up flow now returns "Check your email for a confirmation
   link to finish signing up." That branch of `signUp()` in
   `app/(auth)/actions.ts` exists but has never been exercised — test it.
4. Configure a real SMTP sender first (Authentication → Emails). Supabase's
   built-in sender is heavily rate-limited and not for production.

### 2. Set the Site URL and redirect allow-list

Authentication → URL Configuration still points at defaults. Set the Site URL
to the deployed origin and add only the origins Rocket actually uses. Leaving
this permissive weakens every email link the project sends.

### 3. Rotate credentials if the repository was ever public

`.env.local` is gitignored and no key has been committed. If that ever changes,
rotate the service-role key immediately — it bypasses Row Level Security
entirely.

## Before the first paying customer

- **Confirm backups.** The Free plan's retention is short. Check what the plan
  in use actually guarantees before real customer assets exist.
- **Revisit the Free tier limits.** The project sits on Free. Understand the
  quota and what happens when it is exceeded (projects can go read-only).
- **Review `businesses.created_by = on delete restrict`.** Deleting an auth user
  who created a business currently fails. Decide the real account-deletion
  story before anyone asks to be deleted.
- **Re-run the security advisors.** Supabase dashboard → Advisors → Security,
  after every migration that adds a table or policy.

## Per-stage reminders

- Every new customer-data table needs RLS enabled **and** a test in
  `tests/rls.test.ts` proving cross-business access is blocked. An unprotected
  table is the single most likely way this product leaks one customer's data to
  another.
- Never add an INSERT/UPDATE/DELETE policy to `internal_roles`. Its absence is
  what stops a customer granting themselves operator access.
- Never add a DELETE policy to the `business-assets` bucket. Originals are
  preserved by design (`CLAUDE.md` rule 6).
