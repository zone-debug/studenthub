"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  Trash2,
} from "lucide-react";
import type {
  AssignmentPriority,
  AssignmentStatus,
  AssignmentWithCourse,
  Course,
} from "@/types";
import {
  deleteAssignment,
  updateAssignmentStatus,
} from "@/features/assignments/actions";
import { AssignmentFormDialog } from "@/features/assignments/components/assignment-form-dialog";
import { getCourseColor } from "@/features/courses/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface AssignmentsViewProps {
  assignments: AssignmentWithCourse[];
  courses: Pick<Course, "id" | "code" | "title" | "color">[];
  initialCourseFilter?: string;
  schemaError?: string | null;
}

type StatusFilter = "all" | AssignmentStatus;

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
];

const PRIORITY_STYLES: Record<
  AssignmentPriority,
  { label: string; className: string }
> = {
  high: {
    label: "High",
    className:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  medium: {
    label: "Medium",
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  low: {
    label: "Low",
    className: "border-border bg-muted text-muted-foreground",
  },
};

function formatDueDate(iso: string | null): {
  label: string;
  isOverdue: boolean;
} | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const isOverdue = date.getTime() < Date.now();
  const label = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  return { label, isOverdue };
}

function getNextStatus(current: AssignmentStatus): AssignmentStatus {
  if (current === "todo") return "in_progress";
  if (current === "in_progress") return "done";
  return "todo";
}

function AssignmentRow({
  assignment,
  courses,
}: {
  assignment: AssignmentWithCourse;
  courses: Pick<Course, "id" | "code" | "title" | "color">[];
}) {
  const [isPending, startTransition] = useTransition();
  const due = formatDueDate(assignment.due_at);
  const priority = PRIORITY_STYLES[assignment.priority];
  const courseColor = assignment.course
    ? getCourseColor(assignment.course.color)
    : null;
  const isDone = assignment.status === "done";

  const handleCycleStatus = () => {
    startTransition(async () => {
      await updateAssignmentStatus(
        assignment.id,
        getNextStatus(assignment.status)
      );
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deleteAssignment(assignment.id);
    });
  };

  return (
    <div
      className={`group flex items-start justify-between gap-3 border-b border-border/60 px-4 py-3.5 transition-colors last:border-b-0 hover:bg-muted/35 ${
        isPending ? "opacity-60" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={handleCycleStatus}
          disabled={isPending}
          aria-label={`Change status of ${assignment.title} (currently ${assignment.status.replace("_", " ")})`}
          title="Click to cycle status: To do → In progress → Done"
          className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-foreground"
        >
          {assignment.status === "done" ? (
            <CheckCircle2
              className="size-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : assignment.status === "in_progress" ? (
            <Clock
              className="size-4 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
          ) : (
            <Circle className="size-4" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={`text-sm font-medium ${
                isDone
                  ? "text-muted-foreground line-through"
                  : "text-foreground"
              }`}
            >
              {assignment.title}
            </p>
            {assignment.course && courseColor && (
              <Badge
                variant="outline"
                className={`gap-1 font-mono text-[10px] ${courseColor.badgeClass}`}
              >
                <span
                  className={`size-1.5 rounded-full ${courseColor.dotClass}`}
                  aria-hidden="true"
                />
                {assignment.course.code}
              </Badge>
            )}
            <Badge
              variant="outline"
              className={`text-[10px] ${priority.className}`}
            >
              {priority.label}
            </Badge>
          </div>

          {assignment.description && (
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {assignment.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {due && (
          <span
            className={`hidden items-center gap-1 text-xs sm:inline-flex ${
              due.isOverdue && !isDone
                ? "font-medium text-rose-600 dark:text-rose-400"
                : "text-muted-foreground"
            }`}
          >
            <CalendarClock className="size-3.5" aria-hidden="true" />
            {due.label}
          </span>
        )}

        <div className="flex items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
          <AssignmentFormDialog courses={courses} assignment={assignment} />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            disabled={isPending}
            onClick={handleDelete}
            aria-label={`Delete ${assignment.title}`}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AssignmentsView({
  assignments,
  courses,
  initialCourseFilter = "",
  schemaError,
}: AssignmentsViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [courseFilter, setCourseFilter] = useState(initialCourseFilter);

  const filtered = useMemo(() => {
    return assignments.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (courseFilter && item.course_id !== courseFilter) {
        return false;
      }
      return true;
    });
  }, [assignments, statusFilter, courseFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Assignments</h1>
          <p className="text-sm text-muted-foreground">
            Track deadlines, priorities, and progress across all your courses.
          </p>
        </div>
        <AssignmentFormDialog
          courses={courses}
          defaultCourseId={courseFilter || undefined}
        />
      </div>

      {schemaError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Database migration needed</p>
            <p className="mt-0.5">
              Run{" "}
              <code className="font-mono">
                supabase/migrations/0002_courses_and_assignments.sql
              </code>{" "}
              in your Supabase SQL Editor to enable Courses and Assignments.
            </p>
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter assignments by status"
          className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Filter by course"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <option value="">All courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} — {course.title}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed border-border/90 bg-card/50 shadow-none">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
              <CheckSquare className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-sm font-medium text-foreground">
              {assignments.length === 0
                ? "No assignments yet"
                : "No matching assignments"}
            </h2>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {assignments.length === 0
                ? "Create your first assignment to keep upcoming deadlines and study tasks on track."
                : "Try switching your status or course filter."}
            </p>
            {assignments.length === 0 && (
              <div className="mt-5">
                <AssignmentFormDialog
                  courses={courses}
                  defaultCourseId={courseFilter || undefined}
                  triggerLabel="Add your first assignment"
                />
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-border/80 bg-card shadow-none">
          <div className="divide-y divide-border/60">
            {filtered.map((assignment) => (
              <AssignmentRow
                key={assignment.id}
                assignment={assignment}
                courses={courses}
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
