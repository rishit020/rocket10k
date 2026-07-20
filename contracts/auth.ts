import { z } from "zod";

/**
 * Shared validation for authentication input.
 *
 * Used by the sign-in and sign-up server actions. Validation runs on the
 * server; the browser is never the enforcement point.
 */
export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .email("Enter a valid email address.");

/**
 * Supabase enforces a 6-character minimum by default. We ask for 8 so the
 * rule is ours and stays stable if the project setting changes.
 */
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;

/** Result shape returned by the auth server actions to their forms. */
export type AuthFormState = {
  error?: string;
  message?: string;
};

const DEFAULT_NEXT = "/dashboard";

/**
 * Only allow same-origin relative redirects. Without this, `?next=` is an open
 * redirect that bounces a freshly signed-in user to an attacker's page.
 *
 * Naive prefix checks are not enough, because the browser normalizes the value
 * before it navigates:
 *   - "//evil.com"   protocol-relative, already absolute
 *   - "/\\evil.com"  the URL Standard treats \ as / for http(s), so this is
 *                    also protocol-relative
 *   - "/\t/evil.com" tabs and newlines are stripped from the whole string
 *                    first, leaving "//evil.com"
 * So: strip what the parser strips, reject backslashes outright, then require
 * exactly one leading slash.
 */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return DEFAULT_NEXT;

  // The URL parser removes ASCII tab/newline anywhere in the string.
  const stripped = value.replace(/[\t\n\r]/g, "");

  if (stripped.includes("\\")) return DEFAULT_NEXT;
  if (!stripped.startsWith("/")) return DEFAULT_NEXT;
  if (stripped.startsWith("//")) return DEFAULT_NEXT;

  return stripped;
}
