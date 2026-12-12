"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Wallet,
} from "lucide-react";
import type { CoursePreview } from "@/types";
import { siteConfig } from "@/config/site";
import { signOut } from "@/features/auth/actions";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { CommandPalette } from "@/components/workspace/command-palette";
import { NotificationBell } from "@/components/workspace/notification-bell";
import type { ReminderAssignment } from "@/features/notifications/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

interface WorkspaceShellProps {
  user: {
    displayName: string;
    email: string;
  };
  courses?: CoursePreview[];
  assignments?: ReminderAssignment[];
  nowMs?: number;
  children: ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/dashboard/courses",
    label: "Courses",
    icon: BookOpen,
    exact: false,
  },
  {
    href: "/dashboard/assignments",
    label: "Assignments",
    icon: CheckSquare,
    exact: false,
  },
  {
    href: "/dashboard/calendar",
    label: "Calendar",
    icon: Calendar,
    exact: false,
  },
  {
    href: "/dashboard/notes",
    label: "Notes",
    icon: FileText,
    exact: false,
  },
  {
    href: "/dashboard/focus",
    label: "Focus Timer",
    icon: Clock,
    exact: false,
  },
  {
    href: "/dashboard/expenses",
    label: "Expenses",
    icon: Wallet,
    exact: false,
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
    exact: false,
  },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function SidebarNav({
  pathname,
  onNavigate,
  onOpenSearch,
}: {
  pathname: string;
  onNavigate?: () => void;
  onOpenSearch: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-3">
      <button
        type="button"
        onClick={() => {
          onNavigate?.();
          onOpenSearch();
        }}
        className="flex h-8 w-full items-center justify-between rounded-lg border border-sidebar-border bg-background/70 px-2.5 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground"
      >
        <span className="inline-flex items-center gap-2">
          <Search className="size-3.5" aria-hidden="true" />
          <span>Quick jump...</span>
        </span>
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
          Ctrl K
        </kbd>
      </button>

      <div className="space-y-1">
        <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          Workspace
        </p>
        <nav aria-label="Workspace navigation" className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function WorkspaceShell({
  user,
  courses = [],
  assignments = [],
  nowMs = 0,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const initials = getInitials(user.displayName);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        courses={courses}
        assignments={assignments}
      />

      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-sidebar-foreground transition-opacity hover:opacity-80"
          >
            <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-background shadow-xs">
              <GraduationCap className="size-4" aria-hidden="true" />
            </span>
            <span>{siteConfig.name}</span>
          </Link>
          <div className="flex items-center gap-0.5">
            <NotificationBell assignments={assignments} nowMs={nowMs} />
            <ThemeToggle />
          </div>
        </div>

        <SidebarNav
          pathname={pathname}
          onOpenSearch={() => setPaletteOpen(true)}
        />

        <div className="border-t border-sidebar-border p-3">
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-sidebar-accent/60"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-xs font-semibold text-foreground">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-sidebar-foreground">
                {user.displayName}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user.email}
              </p>
            </div>
          </Link>
          <Separator className="my-2" />
          <form action={signOut}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              Sign out
            </Button>
          </form>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border/70 bg-background/85 px-4 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-2">
            <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <DialogTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <Menu className="size-4" aria-hidden="true" />
              </DialogTrigger>
              <DialogContent className="top-0 left-0 flex h-full max-w-[280px] translate-x-0 translate-y-0 flex-col rounded-none border-r border-border p-0 sm:max-w-[280px]">
                <DialogHeader className="border-b border-border px-4 py-3.5 text-left">
                  <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
                    <GraduationCap className="size-4" aria-hidden="true" />
                    {siteConfig.name}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Workspace navigation menu
                  </DialogDescription>
                </DialogHeader>
                <SidebarNav
                  pathname={pathname}
                  onNavigate={() => setMobileMenuOpen(false)}
                  onOpenSearch={() => setPaletteOpen(true)}
                />
                <div className="border-t border-border p-3">
                  <p className="truncate px-2 text-xs font-medium text-foreground">
                    {user.displayName}
                  </p>
                  <p className="truncate px-2 pb-2 text-[11px] text-muted-foreground">
                    {user.email}
                  </p>
                  <form action={signOut}>
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                    >
                      <LogOut className="size-3.5" aria-hidden="true" />
                      Sign out
                    </Button>
                  </form>
                </div>
              </DialogContent>
            </Dialog>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight"
            >
              <GraduationCap className="size-4" aria-hidden="true" />
              <span>{siteConfig.name}</span>
            </Link>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open command palette"
              onClick={() => setPaletteOpen(true)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Search className="size-4" aria-hidden="true" />
            </Button>
            <NotificationBell assignments={assignments} nowMs={nowMs} />
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
