import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your StudentHub workspace.",
};

interface LoginContentProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function LoginContent({ searchParams }: LoginContentProps) {
  const params = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <AuthForm
      mode="login"
      supabaseConfigured={supabaseConfigured}
      nextPath={params.next}
      callbackError={params.error === "auth_callback_failed"}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-6 py-12">
        <Suspense
          fallback={
            <div className="h-[380px] w-full max-w-md animate-pulse rounded-xl border border-border bg-card/60" />
          }
        >
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
