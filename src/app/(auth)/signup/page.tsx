import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your StudentHub account.",
};

export default function SignUpPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-6 py-12">
        <AuthForm mode="signup" supabaseConfigured={supabaseConfigured} />
      </main>
    </div>
  );
}
