import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { ExpensesView } from "@/features/expenses/components/expenses-view";
import { getCurrentUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Expenses",
  description: "Track your student expenses and monthly budget in StudentHub.",
};

async function ExpensesContent() {
  await io();
  const todayIso = new Date().toISOString().slice(0, 10);

  if (!isSupabaseConfigured()) {
    return (
      <ExpensesView
        expenses={[]}
        monthlyBudget={null}
        currency="MYR"
        todayIso={todayIso}
      />
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [expensesRes, profileRes] = await Promise.all([
    supabase
      .from("expenses")
      .select("*")
      .eq("user_id", user.id)
      .order("spent_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("monthly_budget, currency")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const schemaError =
    expensesRes.error?.message ?? profileRes.error?.message ?? null;

  return (
    <ExpensesView
      expenses={expensesRes.data ?? []}
      monthlyBudget={
        profileRes.data?.monthly_budget !== null &&
        profileRes.data?.monthly_budget !== undefined
          ? Number(profileRes.data.monthly_budget)
          : null
      }
      currency={profileRes.data?.currency ?? "MYR"}
      todayIso={todayIso}
      schemaError={schemaError}
    />
  );
}

export default function ExpensesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
          </div>
        </div>
      }
    >
      <ExpensesContent />
    </Suspense>
  );
}
