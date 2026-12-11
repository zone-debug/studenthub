import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { FocusSessionWithCourse } from "@/types";
import { FocusTimerView } from "@/features/focus/components/focus-timer-view";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Focus Timer",
  description: "Run Pomodoro focus sessions and track your study time.",
};

async function FocusContent() {
  if (!isSupabaseConfigured()) {
    return <FocusTimerView sessions={[]} courses={[]} />;
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [sessionsRes, coursesRes] = await Promise.all([
    supabase
      .from("focus_sessions")
      .select(
        "*, course:courses!focus_sessions_course_id_fkey(id, code, title, color)"
      )
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false })
      .limit(20),
    supabase
      .from("courses")
      .select("id, code, title, color")
      .eq("user_id", user.id)
      .order("code", { ascending: true }),
  ]);

  const sessions: FocusSessionWithCourse[] = (sessionsRes.data ?? []).map(
    (row) => ({
      ...row,
      course: Array.isArray(row.course) ? (row.course[0] ?? null) : row.course,
    })
  );

  return (
    <FocusTimerView
      sessions={sessions}
      courses={coursesRes.data ?? []}
      schemaError={sessionsRes.error?.message ?? null}
    />
  );
}

export default function FocusPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="h-80 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      }
    >
      <FocusContent />
    </Suspense>
  );
}
