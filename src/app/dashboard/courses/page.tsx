import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CoursesView } from "@/features/courses/components/courses-view";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Courses",
  description: "Manage your courses in StudentHub.",
};

async function CoursesContent() {
  if (!isSupabaseConfigured()) {
    return <CoursesView courses={[]} assignmentCounts={{}} />;
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [coursesRes, assignmentsRes] = await Promise.all([
    supabase
      .from("courses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("assignments")
      .select("course_id, status")
      .eq("user_id", user.id)
      .neq("status", "done"),
  ]);

  const assignmentCounts: Record<string, number> = {};
  for (const row of assignmentsRes.data ?? []) {
    if (row.course_id) {
      assignmentCounts[row.course_id] =
        (assignmentCounts[row.course_id] ?? 0) + 1;
    }
  }

  return (
    <CoursesView
      courses={coursesRes.data ?? []}
      assignmentCounts={assignmentCounts}
      schemaError={coursesRes.error?.message ?? null}
    />
  );
}

export default function CoursesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-36 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-36 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-36 animate-pulse rounded-xl border border-border bg-card/60" />
          </div>
        </div>
      }
    >
      <CoursesContent />
    </Suspense>
  );
}
