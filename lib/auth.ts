import "server-only";

import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Returns the signed-in user or redirects to /login.
 *
 * Middleware already blocks unauthenticated requests to protected routes, but
 * pages call this too: middleware can be bypassed by direct RSC requests, and
 * a page that assumes a user without checking is one refactor away from
 * leaking. Cheap check, real guarantee.
 */
export async function requireUser(nextPath: string): Promise<User> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}

/**
 * True when the signed-in user holds an internal operator or admin role.
 *
 * Reads `internal_roles`, whose RLS SELECT policy only returns rows to
 * internal users. A customer gets zero rows, so this returns false — the
 * database is the authority, not this function.
 */
export async function isInternalUser(): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("internal_roles")
    .select("role")
    .maybeSingle();

  if (error) return false;
  return data !== null;
}
