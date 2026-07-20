import Link from "next/link";
import { requireUser, isInternalUser } from "@/lib/auth";
import { signOut } from "./actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/dashboard");
  const internal = await isInternalUser();

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <nav className="flex items-center gap-5">
            <Link
              href="/dashboard"
              className="text-sm font-semibold tracking-tight text-slate-900"
            >
              Rocket
            </Link>
            {internal ? (
              <Link
                href="/operator"
                className="text-sm text-slate-600 hover:text-slate-900"
              >
                Operator
              </Link>
            ) : null}
          </nav>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-500 sm:inline">
              {user.email}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
    </div>
  );
}
