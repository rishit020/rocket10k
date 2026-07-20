import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard — Rocket" };

export default async function DashboardPage() {
  await requireUser("/dashboard");

  return (
    <section aria-labelledby="dashboard-heading">
      <h1
        id="dashboard-heading"
        className="text-2xl font-semibold tracking-tight text-slate-900"
      >
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Your account is set up. There is nothing to show here yet.
      </p>

      <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-900">
          Next: set up your business
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
          Business setup, brand profile, and asset uploads arrive in the next
          stage. You will be able to request content once they do.
        </p>
      </div>
    </section>
  );
}
