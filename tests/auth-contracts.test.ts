import { describe, expect, it } from "vitest";
import { safeNextPath, signInSchema, signUpSchema } from "@/contracts/auth";

describe("signUpSchema", () => {
  it("accepts a valid email and password", () => {
    const result = signUpSchema.safeParse({
      email: "owner@example.com",
      password: "correct-horse",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a malformed email", () => {
    const result = signUpSchema.safeParse({
      email: "not-an-email",
      password: "correct-horse",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password under 8 characters", () => {
    const result = signUpSchema.safeParse({
      email: "owner@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password over the bcrypt 72-byte limit", () => {
    const result = signUpSchema.safeParse({
      email: "owner@example.com",
      password: "a".repeat(73),
    });
    expect(result.success).toBe(false);
  });

  it("trims surrounding whitespace from the email", () => {
    const result = signUpSchema.safeParse({
      email: "  owner@example.com  ",
      password: "correct-horse",
    });
    expect(result.success && result.data.email).toBe("owner@example.com");
  });
});

describe("signInSchema", () => {
  it("does not impose a length minimum on an existing password", () => {
    // Accounts created before a policy change must still be able to sign in.
    const result = signInSchema.safeParse({
      email: "owner@example.com",
      password: "old",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an empty password", () => {
    const result = signInSchema.safeParse({
      email: "owner@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("keeps a same-origin relative path", () => {
    expect(safeNextPath("/dashboard/settings")).toBe("/dashboard/settings");
  });

  it("falls back when absent", () => {
    expect(safeNextPath(null)).toBe("/dashboard");
    expect(safeNextPath(undefined)).toBe("/dashboard");
    expect(safeNextPath("")).toBe("/dashboard");
  });

  it("blocks absolute URLs to other origins", () => {
    expect(safeNextPath("https://evil.example.com")).toBe("/dashboard");
  });

  it("blocks protocol-relative URLs", () => {
    // "//evil.com" is a valid absolute URL to a browser, and starts with "/".
    expect(safeNextPath("//evil.example.com")).toBe("/dashboard");
  });

  it("blocks backslash-prefixed URLs", () => {
    // The URL Standard treats \ as / for http(s), making this protocol-relative.
    expect(safeNextPath("/\\evil.example.com")).toBe("/dashboard");
    expect(safeNextPath("\\\\evil.example.com")).toBe("/dashboard");
  });

  it("blocks URLs that become protocol-relative once tabs are stripped", () => {
    // The parser strips ASCII tab/newline before parsing, so "/\t/evil.com"
    // becomes "//evil.com".
    expect(safeNextPath("/\t/evil.example.com")).toBe("/dashboard");
    expect(safeNextPath("/\n/evil.example.com")).toBe("/dashboard");
    expect(safeNextPath("/\r/evil.example.com")).toBe("/dashboard");
  });

  it("still allows an ordinary nested path", () => {
    expect(safeNextPath("/dashboard/assets?tab=photos")).toBe(
      "/dashboard/assets?tab=photos",
    );
  });
});
