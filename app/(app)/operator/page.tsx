import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser, isInternalUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Operator — Rocket" };

export default async function OperatorPage() {
  await requireUser("/operator");

  // notFound() rather than a "forbidden" page: a customer probing /operator
  // learns nothing about whether the route exists.
  if (!(await isInternalUser())) {
    notFound();
  }

  return (
    <section aria-labelledby="operator-heading">
      <h1
        id="operator-heading"
        className="text-2xl font-semibold tracking-tight text-slate-900"
      >
        Operator queue
      </h1>
      <p className="mt-1 text-sm text-slate-500">Internal use only.</p>

      <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-900">No requests yet</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
          Content requests and fulfillment tooling arrive in a later stage.
        </p>
      </div>
    </section>
  );
}
