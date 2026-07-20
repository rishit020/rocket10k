import Link from "next/link";
import type { Metadata } from "next";
import { AuthForm } from "../AuthForm";
import { signUp } from "../actions";

export const metadata: Metadata = { title: "Create account — Rocket" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold tracking-tight text-slate-900">
        Create your account
      </h1>
      <p className="mb-6 text-sm text-slate-500">
        You&apos;ll set up your business next.
      </p>

      <AuthForm
        action={signUp}
        submitLabel="Create account"
        pendingLabel="Creating account…"
        passwordAutoComplete="new-password"
        passwordHint="At least 8 characters."
      />

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-slate-900 underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
