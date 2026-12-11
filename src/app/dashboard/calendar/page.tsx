import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import type { AssignmentWithCourse } from "@/types";
import { CalendarView } from "@/features/calendar/components/calendar-view";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Calendar",
  description: "View your assignment deadlines on a monthly calendar.",
};

async function CalendarContent() {
  await io();
  const now = new Date();
  const initialYear = now.getFullYear();
  const initialMonth = now.getMonth();
  const initialDay = now.getDate();

  if (!isSupabaseConfigured()) {
    return (
      <CalendarView
        assignments={[]}
        courses={[]}
        initialYear={initialYear}
        initialMonth={initialMonth}
        initialDay={initialDay}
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
      .order("due_at", { ascending: true, nullsFirst: false }),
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
    <CalendarView
      assignments={assignments}
      courses={coursesRes.data ?? []}
      initialYear={initialYear}
      initialMonth={initialMonth}
      initialDay={initialDay}
    />
  );
}

export default function CalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="h-[460px] animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      }
    >
      <CalendarContent />
    </Suspense>
  );
}
