import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { ensureUserProfile } from "@/features/auth/profile";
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

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await ensureUserProfile(supabase, user);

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
      .select("id, title, status")
      .eq("user_id", user.id)
      .neq("status", "done")
      .order("due_at", { ascending: true, nullsFirst: false })
      .limit(10),
  ]);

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
