/**
 * Route access rules.
 *
 * Deliberately free of Supabase and environment imports so it can be reasoned
 * about — and tested — on its own. Middleware supplies the session state.
 */

/** Route prefixes that require an authenticated user. */
export const PROTECTED_PREFIXES = ["/dashboard", "/operator"];

/** Routes a signed-in user should not sit on. */
export const AUTH_ROUTES = ["/login", "/signup"];

/**
 * Returns the path to redirect to, or null to let the request through.
 */
export function resolveRedirect(
  pathname: string,
  isAuthenticated: boolean,
): string | null {
  if (
    !isAuthenticated &&
    PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))
  ) {
    return "/login";
  }
  if (isAuthenticated && AUTH_ROUTES.includes(pathname)) {
    return "/dashboard";
  }
  return null;
}
