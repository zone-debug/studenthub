import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { ensureUserProfile } from "@/features/auth/profile";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

async function AuthenticatedWorkspace({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <WorkspaceShell
        user={{
          displayName: "Setup Mode",
          email: "Connect Supabase in .env.local",
        }}
      >
        {children}
      </WorkspaceShell>
    );
  }

  await io();
  // eslint-disable-next-line react-hooks/purity
  const nowMs = Date.now();

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [profileRes, coursesRes, assignmentsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("courses")
      .select("id, code, title, color")
      .eq("user_id", user.id)
      .order("code", { ascending: true }),
    supabase
      .from("assignments")
      .select("id, title, status, priority, due_at")
      .eq("user_id", user.id)
      .neq("status", "done")
      .order("due_at", { ascending: true, nullsFirst: false })
      .limit(20),
  ]);

  if (!profileRes.data) {
    await ensureUserProfile(supabase, user);
  }

  const displayName =
    profileRes.data?.full_name ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null) ||
    user.email?.split("@")[0] ||
    "Student";

  return (
    <WorkspaceShell
      user={{
        displayName,
        email: user.email ?? "",
      }}
      courses={coursesRes.data ?? []}
      assignments={assignmentsRes.data ?? []}
      nowMs={nowMs}
    >
      {children}
    </WorkspaceShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen bg-background">
          <div className="hidden w-60 border-r border-border bg-sidebar md:block" />
          <div className="flex-1 p-8">
            <div className="mx-auto h-48 max-w-5xl animate-pulse rounded-xl border border-border bg-card/60" />
          </div>
        </div>
      }
    >
      <AuthenticatedWorkspace>{children}</AuthenticatedWorkspace>
    </Suspense>
  );
}
