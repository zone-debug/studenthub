import Link from "next/link";
import { GraduationCap, WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center text-foreground">
      <div className="max-w-sm space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-border bg-card">
          <WifiOff className="size-5 text-muted-foreground" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">
          You&apos;re offline
        </h1>
        <p className="text-sm text-muted-foreground">
          StudentHub needs an internet connection to sync your courses,
          assignments, notes, and expenses.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <GraduationCap className="size-4" aria-hidden="true" />
            Try again
          </Link>
        </div>
      </div>
    </div>
  );
}
