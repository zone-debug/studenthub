import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { NoteWithCourse } from "@/types";
import { NotesView } from "@/features/notes/components/notes-view";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Notes",
  description: "Organize your lecture notes and study guides in StudentHub.",
};

async function NotesContent() {
  if (!isSupabaseConfigured()) {
    return <NotesView notes={[]} courses={[]} />;
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [notesRes, coursesRes] = await Promise.all([
    supabase
      .from("notes")
      .select("*, course:courses!notes_course_id_fkey(id, code, title, color)")
      .eq("user_id", user.id)
      .order("pinned", { ascending: false })
      .order("updated_at", { ascending: false }),
    supabase
      .from("courses")
      .select("id, code, title, color")
      .eq("user_id", user.id)
      .order("code", { ascending: true }),
  ]);

  const notes: NoteWithCourse[] = (notesRes.data ?? []).map((row) => ({
    ...row,
    course: Array.isArray(row.course) ? (row.course[0] ?? null) : row.course,
  }));

  return (
    <NotesView
      notes={notes}
      courses={coursesRes.data ?? []}
      schemaError={notesRes.error?.message ?? null}
    />
  );
}

export default function NotesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-44 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-44 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-44 animate-pulse rounded-xl border border-border bg-card/60" />
          </div>
        </div>
      }
    >
      <NotesContent />
    </Suspense>
  );
}
