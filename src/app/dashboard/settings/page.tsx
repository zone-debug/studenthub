import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsView } from "@/features/settings/components/settings-view";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your StudentHub profile and appearance preferences.",
};

async function SettingsContent() {
  if (!isSupabaseConfigured()) {
    return <SettingsView email="" profile={null} />;
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return <SettingsView email={user.email ?? ""} profile={profile} />;
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="h-64 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
