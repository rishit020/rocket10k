import Link from "next/link";
import type { Metadata } from "next";
import { AuthForm } from "../AuthForm";
import { signIn } from "../actions";
import { safeNextPath } from "@/contracts/auth";

export const metadata: Metadata = { title: "Sign in — Rocket" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <>
      <h1 className="mb-1 text-xl font-semibold tracking-tight text-slate-900">
        Sign in
      </h1>
      <p className="mb-6 text-sm text-slate-500">Welcome back.</p>

      <AuthForm
        action={signIn}
        submitLabel="Sign in"
        pendingLabel="Signing in…"
        passwordAutoComplete="current-password"
        next={safeNextPath(next)}
      />

      <p className="mt-6 text-center text-sm text-slate-500">
        No account?{" "}
        <Link
          href="/signup"
          className="font-medium text-slate-900 underline underline-offset-4"
        >
          Create one
        </Link>
      </p>
    </>
  );
}
