import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckSquare,
  Clock,
  FileText,
} from "lucide-react";
import { AssignmentFormDialog } from "@/features/assignments/components/assignment-form-dialog";
import { CourseFormDialog } from "@/features/courses/components/course-form-dialog";
import { getCourseColor } from "@/features/courses/constants";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Overview",
  description: "Your StudentHub workspace overview.",
};

function formatShortDate(iso: string | null): string {
  if (!iso) return "No due date";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "No due date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

async function OverviewContent() {
  if (!isSupabaseConfigured()) {
    return (
      <Card className="border-border/80 bg-card shadow-xs">
        <CardHeader>
          <CardTitle className="text-base">
            Connect Supabase to activate your workspace
          </CardTitle>
          <CardDescription>
            Add your Supabase credentials in .env.local and run the SQL
            migrations in supabase/migrations/.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [profileRes, coursesRes, assignmentsRes, notesRes, focusRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("courses")
        .select("id, code, title, color, term")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("assignments")
        .select(
          "id, title, status, priority, due_at, course:courses!assignments_course_id_fkey(id, code, color)"
        )
        .eq("user_id", user.id)
        .order("due_at", { ascending: true, nullsFirst: false }),
      supabase.from("notes").select("id").eq("user_id", user.id),
      supabase
        .from("focus_sessions")
        .select("duration_minutes, mode")
        .eq("user_id", user.id),
    ]);

  const displayName =
    profileRes.data?.full_name ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null) ||
    user.email?.split("@")[0] ||
    "Student";

  const courses = coursesRes.data ?? [];
  const assignments = (assignmentsRes.data ?? []).map((row) => ({
    ...row,
    course: Array.isArray(row.course) ? (row.course[0] ?? null) : row.course,
  }));

  const schemaError =
    coursesRes.error?.message ?? assignmentsRes.error?.message ?? null;

  const openAssignments = assignments.filter((a) => a.status !== "done");
  const notesCount = notesRes.data?.length ?? 0;
  const focusMinutes = (focusRes.data ?? [])
    .filter((s) => s.mode === "focus")
    .reduce((sum, s) => sum + s.duration_minutes, 0);
  const upcoming = openAssignments.slice(0, 5);

  const stats = [
    {
      label: "Active courses",
      value: String(courses.length),
      icon: BookOpen,
      href: "/dashboard/courses",
    },
    {
      label: "Open assignments",
      value: String(openAssignments.length),
      icon: CheckSquare,
      href: "/dashboard/assignments",
    },
    {
      label: "Study notes",
      value: String(notesCount),
      icon: FileText,
      href: "/dashboard/notes",
    },
    {
      label: "Focus time",
      value: `${focusMinutes}m`,
      icon: Clock,
      href: "/dashboard/focus",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Here is a snapshot of your courses and upcoming deadlines.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CourseFormDialog />
          <AssignmentFormDialog courses={courses} />
        </div>
      </div>

      {schemaError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Run the Phase 3 SQL migration</p>
            <p className="mt-0.5">
              Execute{" "}
              <code className="font-mono">
                supabase/migrations/0002_courses_and_assignments.sql
              </code>{" "}
              in your Supabase SQL Editor to create the{" "}
              <code className="font-mono">courses</code> and{" "}
              <code className="font-mono">assignments</code> tables.
            </p>
          </div>
        </div>
      )}

      {/* Metrics grid */}
      <section
        aria-label="Workspace metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="group block">
              <Card className="border-border/80 bg-card shadow-none transition-colors group-hover:border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardDescription className="text-xs font-medium">
                    {stat.label}
                  </CardDescription>
                  <Icon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold tracking-tight text-foreground">
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </section>

      {/* Two-column summary */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/80 bg-card shadow-none lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border/60 pb-3">
            <div>
              <CardTitle className="text-sm font-semibold">
                Upcoming assignments
              </CardTitle>
              <CardDescription className="text-xs">
                Next open tasks sorted by due date
              </CardDescription>
            </div>
            <Link
              href="/dashboard/assignments"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>

          <CardContent className="p-0">
            {upcoming.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-muted-foreground">
                No open assignments right now. Enjoy the calm — or add your next
                task above.
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {upcoming.map((item) => {
                  const courseColor = item.course
                    ? getCourseColor(item.course.color)
                    : null;
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="truncate font-medium text-foreground">
                          {item.title}
                        </span>
                        {item.course && courseColor && (
                          <Badge
                            variant="outline"
                            className={`shrink-0 font-mono text-[10px] ${courseColor.badgeClass}`}
                          >
                            {item.course.code}
                          </Badge>
                        )}
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                        <CalendarClock
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        {formatShortDate(item.due_at)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border/60 pb-3">
            <div>
              <CardTitle className="text-sm font-semibold">Courses</CardTitle>
              <CardDescription className="text-xs">
                Your current classes
              </CardDescription>
            </div>
            <Link
              href="/dashboard/courses"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Manage
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>

          <CardContent className="p-0">
            {courses.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-muted-foreground">
                No courses added yet.
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {courses.slice(0, 5).map((course) => {
                  const color = getCourseColor(course.color);
                  return (
                    <li key={course.id}>
                      <Link
                        href={`/dashboard/assignments?course=${course.id}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/40"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`size-2 shrink-0 rounded-full ${color.dotClass}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-foreground">
                              {course.title}
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {course.code}
                              {course.term ? ` · ${course.term}` : ""}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
          </div>
        </div>
      }
    >
      <OverviewContent />
    </Suspense>
  );
}
