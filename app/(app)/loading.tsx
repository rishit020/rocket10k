export default function Loading() {
  return (
    <div className="min-h-dvh px-4 py-10" role="status" aria-label="Loading">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-72 animate-pulse rounded bg-slate-200" />
        <div className="h-40 w-full animate-pulse rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}
