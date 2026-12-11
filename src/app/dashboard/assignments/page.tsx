import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { AssignmentWithCourse } from "@/types";
import { AssignmentsView } from "@/features/assignments/components/assignments-view";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Assignments",
  description: "Track your assignments and deadlines in StudentHub.",
};

async function AssignmentsContent({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const params = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <AssignmentsView
        assignments={[]}
        courses={[]}
        initialCourseFilter={params.course ?? ""}
      />
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [assignmentsRes, coursesRes] = await Promise.all([
    supabase
      .from("assignments")
      .select(
        "*, course:courses!assignments_course_id_fkey(id, code, title, color)"
      )
      .eq("user_id", user.id)
      .order("due_at", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("courses")
      .select("id, code, title, color")
      .eq("user_id", user.id)
      .order("code", { ascending: true }),
  ]);

  const assignments: AssignmentWithCourse[] = (assignmentsRes.data ?? []).map(
    (row) => ({
      ...row,
      course: Array.isArray(row.course) ? (row.course[0] ?? null) : row.course,
    })
  );

  return (
    <AssignmentsView
      assignments={assignments}
      courses={coursesRes.data ?? []}
      initialCourseFilter={params.course ?? ""}
      schemaError={assignmentsRes.error?.message ?? null}
    />
  );
}

export default function AssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="h-64 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      }
    >
      <AssignmentsContent searchParams={searchParams} />
    </Suspense>
  );
}
