import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Command,
  FileText,
  GraduationCap,
  Lock,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { siteConfig } from "@/config/site";

const features = [
  {
    icon: BookOpen,
    title: "Courses",
    description:
      "Organize every class with color-coded tags, instructors, terms, and credit counts.",
  },
  {
    icon: CheckSquare,
    title: "Assignments",
    description:
      "Track homework, labs, and exams with priorities, due dates, and one-click status cycling.",
  },
  {
    icon: Calendar,
    title: "Study Calendar",
    description:
      "See your entire month of deadlines at a glance and click any day to plan ahead.",
  },
  {
    icon: FileText,
    title: "Lecture Notes",
    description:
      "Capture summaries and study guides linked directly to each course, with pin and instant search.",
  },
  {
    icon: Clock,
    title: "Focus Timer",
    description:
      "Run distraction-free Pomodoro intervals and log completed deep-work sessions automatically.",
  },
  {
    icon: Command,
    title: "Command Palette",
    description:
      "Press Ctrl+K or ⌘K anywhere to jump between pages, courses, assignments, and themes.",
  },
] as const;

const pillars = [
  {
    icon: Sparkles,
    title: "Designed for focus",
    description:
      "Inspired by Linear and Notion — clean typography, zero clutter, and automatic light & dark themes.",
  },
  {
    icon: Lock,
    title: "Private by default",
    description:
      "Multi-user authentication backed by PostgreSQL Row Level Security so your academic data stays yours.",
  },
  {
    icon: GraduationCap,
    title: "Built for real semesters",
    description:
      "Everything connects around your courses, from upcoming deadlines to study notes and focus history.",
  },
] as const;

const previewTasks = [
  {
    title: "Problem Set 4: Dynamic Programming",
    course: "CS 204",
    dot: "bg-indigo-500",
    due: "Tomorrow · 11:59 PM",
    done: false,
  },
  {
    title: "Linear Algebra Quiz Prep",
    course: "MATH 210",
    dot: "bg-emerald-500",
    due: "Fri · 2:00 PM",
    done: false,
  },
  {
    title: "Read Chapter 6: Cognitive Load",
    course: "PSY 102",
    dot: "bg-amber-500",
    due: "Completed",
    done: true,
  },
] as const;

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-6 pt-16 pb-16 sm:pt-24 sm:pb-20">
          <div className="mx-auto max-w-2xl text-center">
            <Badge
              variant="secondary"
              className="mb-5 gap-1.5 px-3 py-1 text-xs font-medium"
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              Built for students worldwide
            </Badge>

            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Your entire semester, in one calm workspace.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {siteConfig.name} brings your courses, assignments, calendar
              deadlines, lecture notes, and focus sessions together — without
              the noise.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
              >
                Start for free
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Open workspace
              </Link>
            </div>
          </div>

          {/* Product Preview Frame */}
          <div className="mt-14 overflow-hidden rounded-2xl border border-border/90 bg-card shadow-sm">
            {/* Window bar */}
            <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-4 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
              </div>
              <span className="rounded-md border border-border/70 bg-background px-3 py-0.5 font-mono text-[11px] text-muted-foreground">
                studenthub.app/dashboard
              </span>
              <span className="hidden rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
                Ctrl K
              </span>
            </div>

            {/* Mock Workspace Layout */}
            <div className="grid md:grid-cols-12">
              <div className="hidden border-r border-border/70 bg-sidebar/70 p-4 md:col-span-3 md:block">
                <div className="flex items-center gap-2 pb-4 text-xs font-semibold text-foreground">
                  <GraduationCap className="size-4" aria-hidden="true" />
                  <span>{siteConfig.name}</span>
                </div>
                <div className="space-y-1 text-xs">
                  {[
                    { label: "Overview", active: true },
                    { label: "Courses", active: false },
                    { label: "Assignments", active: false },
                    { label: "Calendar", active: false },
                    { label: "Notes", active: false },
                    { label: "Focus Timer", active: false },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`rounded-md px-2.5 py-1.5 font-medium ${
                        item.active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-5 p-5 sm:p-6 md:col-span-9">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Active courses", value: "5" },
                    { label: "Open tasks", value: "8" },
                    { label: "Study notes", value: "24" },
                    { label: "Focus time", value: "3h 20m" },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-border/70 bg-background/70 px-3.5 py-2.5"
                    >
                      <p className="text-[11px] text-muted-foreground">
                        {metric.label}
                      </p>
                      <p className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-border/70 bg-background/70">
                  <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
                    <span className="text-xs font-semibold text-foreground">
                      Upcoming assignments
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Focus · 25:00
                    </span>
                  </div>
                  <div className="divide-y divide-border/60">
                    {previewTasks.map((task) => (
                      <div
                        key={task.title}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <CheckCircle2
                            className={`size-3.5 shrink-0 ${
                              task.done
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground/50"
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            className={`truncate font-medium ${
                              task.done
                                ? "text-muted-foreground line-through"
                                : "text-foreground"
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className="hidden items-center gap-1 rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
                            <span
                              className={`size-1.5 rounded-full ${task.dot}`}
                              aria-hidden="true"
                            />
                            {task.course}
                          </span>
                        </div>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {task.due}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          aria-labelledby="features-heading"
          className="border-t border-border/60 bg-muted/20 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-6">
            <div className="max-w-xl space-y-2">
              <h2
                id="features-heading"
                className="text-2xl font-semibold tracking-tight text-foreground"
              >
                Everything you need to stay ahead
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Six focused tools working together so you spend less time
                organizing and more time learning.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={feature.title}
                    className="border-border/80 bg-card shadow-none transition-colors hover:border-border"
                  >
                    <CardHeader className="space-y-3 pb-2">
                      <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-foreground">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <CardTitle className="text-sm font-semibold">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-xs leading-relaxed">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="border-t border-border/60 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="grid gap-8 md:grid-cols-3">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="space-y-2.5">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-card text-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-semibold text-foreground">
                      {pillar.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border/60 bg-muted/20 py-16">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-6 text-center sm:flex-row sm:text-left">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Ready for a calmer semester?
              </h2>
              <p className="text-sm text-muted-foreground">
                Create your free StudentHub workspace in seconds.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
            >
              Create free account
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <GraduationCap className="size-3.5" aria-hidden="true" />
            {siteConfig.name}
          </span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-foreground">
              Create account
            </Link>
            <Link href="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
