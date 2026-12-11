import { Suspense } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { HeaderAuthNav } from "@/components/layout/header-auth-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-card shadow-xs">
            <GraduationCap className="size-4" aria-hidden="true" />
          </span>
          <span>{siteConfig.name}</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-2"
        >
          <Suspense
            fallback={
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex h-8 items-center rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Get started
                </Link>
              </div>
            }
          >
            <HeaderAuthNav />
          </Suspense>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
