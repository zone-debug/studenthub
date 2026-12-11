export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
        <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
        <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
        <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-border bg-card/60" />
    </div>
  );
}
