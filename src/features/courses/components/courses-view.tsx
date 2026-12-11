"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  GraduationCap,
  Trash2,
  User,
} from "lucide-react";
import type { Course } from "@/types";
import { deleteCourse } from "@/features/courses/actions";
import { getCourseColor } from "@/features/courses/constants";
import { CourseFormDialog } from "@/features/courses/components/course-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface CoursesViewProps {
  courses: Course[];
  assignmentCounts: Record<string, number>;
  schemaError?: string | null;
}

function DeleteCourseButton({ course }: { course: Course }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      const result = await deleteCourse(course.id);
      if (result.error) {
        setError(result.error);
      }
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      disabled={isPending}
      onClick={handleDelete}
      aria-label={`Delete ${course.code}`}
      title={error ?? `Delete ${course.code}`}
      className="text-muted-foreground hover:text-destructive"
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
    </Button>
  );
}

export function CoursesView({
  courses,
  assignmentCounts,
  schemaError,
}: CoursesViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Courses</h1>
          <p className="text-sm text-muted-foreground">
            Keep your semester classes, instructors, and credits in one place.
          </p>
        </div>
        <CourseFormDialog />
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

      {courses.length === 0 ? (
        <Card className="border-dashed border-border/90 bg-card/50 shadow-none">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
              <BookOpen className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-sm font-medium text-foreground">
              No courses yet
            </h2>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Add your first course to start organizing assignments, deadlines,
              and study sessions by class.
            </p>
            <div className="mt-5">
              <CourseFormDialog triggerLabel="Add your first course" />
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const color = getCourseColor(course.color);
            const openCount = assignmentCounts[course.id] ?? 0;

            return (
              <Card
                key={course.id}
                className="group border-border/80 bg-card shadow-none transition-colors hover:border-border"
              >
                <CardHeader className="space-y-2 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className={`gap-1.5 font-mono text-[11px] ${color.badgeClass}`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${color.dotClass}`}
                        aria-hidden="true"
                      />
                      {course.code}
                    </Badge>
                    <div className="flex items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
                      <CourseFormDialog course={course} />
                      <DeleteCourseButton course={course} />
                    </div>
                  </div>
                  <CardTitle className="line-clamp-1 text-base font-semibold tracking-tight">
                    {course.title}
                  </CardTitle>
                  {course.instructor && (
                    <CardDescription className="flex items-center gap-1.5 text-xs">
                      <User className="size-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{course.instructor}</span>
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-3">
                    {course.term && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3" aria-hidden="true" />
                        {course.term}
                      </span>
                    )}
                    {course.credits !== null && (
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap className="size-3" aria-hidden="true" />
                        {course.credits} cr
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/dashboard/assignments?course=${course.id}`}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {openCount} {openCount === 1 ? "task" : "tasks"}
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
