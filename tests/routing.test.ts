import { describe, expect, it } from "vitest";
import { resolveRedirect } from "@/lib/routes";

describe("resolveRedirect", () => {
  it("sends a signed-out user away from /dashboard", () => {
    expect(resolveRedirect("/dashboard", false)).toBe("/login");
  });

  it("sends a signed-out user away from /operator", () => {
    expect(resolveRedirect("/operator", false)).toBe("/login");
  });

  it("protects nested paths under a protected prefix", () => {
    expect(resolveRedirect("/dashboard/settings/billing", false)).toBe(
      "/login",
    );
  });

  it("lets a signed-in user into protected routes", () => {
    // Whether they may see /operator is decided by internal_roles + RLS,
    // not here.
    expect(resolveRedirect("/dashboard", true)).toBeNull();
    expect(resolveRedirect("/operator", true)).toBeNull();
  });

  it("leaves public routes alone for signed-out users", () => {
    expect(resolveRedirect("/", false)).toBeNull();
    expect(resolveRedirect("/login", false)).toBeNull();
    expect(resolveRedirect("/signup", false)).toBeNull();
  });

  it("pushes a signed-in user off the auth pages", () => {
    expect(resolveRedirect("/login", true)).toBe("/dashboard");
    expect(resolveRedirect("/signup", true)).toBe("/dashboard");
  });
});
