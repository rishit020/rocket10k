import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(__dirname, "..");
const SOURCE_DIRS = ["app", "components", "lib", "contracts"];
const SERVICE_KEY = "SUPABASE_SERVICE_ROLE_KEY";

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(entry) ? [full] : [];
  });
}

const sourceFiles = SOURCE_DIRS.flatMap((d) => walk(join(ROOT, d)));

describe("service-role key containment", () => {
  it("finds source files to scan", () => {
    // Guards against the scan silently passing because it walked nothing.
    expect(sourceFiles.length).toBeGreaterThan(5);
  });

  it("never references the service-role key from a client component", () => {
    const offenders = sourceFiles.filter((file) => {
      const src = readFileSync(file, "utf8");
      const isClient = /^\s*["']use client["']/m.test(src);
      if (!isClient) return false;
      return src.includes(SERVICE_KEY) || src.includes("env.server");
    });

    expect(offenders).toEqual([]);
  });

  it("keeps the service-role key out of the browser-safe env module", () => {
    const src = readFileSync(join(ROOT, "lib/env.ts"), "utf8");
    expect(src).not.toContain(SERVICE_KEY);
  });

  it("guards the server env module with the server-only import", () => {
    // This import is what makes a client-side leak a build failure rather
    // than a silent bundle inclusion.
    const src = readFileSync(join(ROOT, "lib/env.server.ts"), "utf8");
    expect(src).toMatch(/^import ["']server-only["'];/m);
  });

  it("does not commit real credentials in .env.example", () => {
    const src = readFileSync(join(ROOT, ".env.example"), "utf8");
    for (const line of src.split("\n")) {
      if (line.trim().startsWith("#") || !line.includes("=")) continue;
      const [, value] = line.split("=");
      expect(value.trim()).toBe("");
    }
  });
});

describe("built client bundle", () => {
  const staticDir = join(ROOT, ".next", "static");
  const built = existsSync(staticDir);

  // Source scanning cannot see what the bundler actually emitted. This runs
  // only after `npm run build`; CI builds before testing is not guaranteed,
  // so it skips rather than fails when the output is absent.
  it.skipIf(!built)("contains no service-role key reference", () => {
    const files = (function collect(dir: string): string[] {
      return readdirSync(dir).flatMap((entry) => {
        const full = join(dir, entry);
        return statSync(full).isDirectory() ? collect(full) : [full];
      });
    })(staticDir);

    const offenders = files.filter((file) =>
      readFileSync(file, "utf8").includes(SERVICE_KEY),
    );

    expect(offenders).toEqual([]);
  });
});
