"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ExpenseCategory } from "@/types";
import { CURRENCIES, EXPENSE_CATEGORIES } from "@/features/expenses/constants";

export interface ExpenseActionState {
  error?: string;
  success?: boolean;
}

const VALID_CATEGORIES = new Set<string>(
  EXPENSE_CATEGORIES.map((c) => c.value)
);
const VALID_CURRENCIES = new Set<string>(CURRENCIES.map((c) => c.code));

function parseCategory(raw: FormDataEntryValue | null): ExpenseCategory {
  const value = String(raw ?? "food").trim();
  return (VALID_CATEGORIES.has(value) ? value : "other") as ExpenseCategory;
}

function parseAmount(raw: FormDataEntryValue | null): number | null {
  const parsed = Number(String(raw ?? "").trim());
  if (Number.isNaN(parsed) || parsed <= 0 || parsed > 9_999_999) {
    return null;
  }
  return Math.round(parsed * 100) / 100;
}

function revalidateExpenseViews() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/expenses");
}

export async function createExpense(
  _prevState: ExpenseActionState,
  formData: FormData
): Promise<ExpenseActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const amount = parseAmount(formData.get("amount"));
  const category = parseCategory(formData.get("category"));
  const spentOn = String(formData.get("spent_on") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!title) {
    return { error: "Expense title is required." };
  }

  if (amount === null) {
    return { error: "Enter a valid amount greater than 0." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to add an expense." };
  }

  const { error } = await supabase.from("expenses").insert({
    user_id: user.id,
    title,
    amount,
    category,
    spent_on: spentOn || new Date().toISOString().slice(0, 10),
    notes,
  });

  if (error) {
    return { error: error.message };
  }

  revalidateExpenseViews();
  return { success: true };
}

export async function updateExpense(
  _prevState: ExpenseActionState,
  formData: FormData
): Promise<ExpenseActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const amount = parseAmount(formData.get("amount"));
  const category = parseCategory(formData.get("category"));
  const spentOn = String(formData.get("spent_on") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!id || !title) {
    return { error: "Expense title is required." };
  }

  if (amount === null) {
    return { error: "Enter a valid amount greater than 0." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to edit an expense." };
  }

  const { error } = await supabase
    .from("expenses")
    .update({
      title,
      amount,
      category,
      spent_on: spentOn || new Date().toISOString().slice(0, 10),
      notes,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateExpenseViews();
  return { success: true };
}

export async function deleteExpense(
  expenseId: string
): Promise<ExpenseActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to delete an expense." };
  }

  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateExpenseViews();
  return { success: true };
}

export async function updateBudgetSettings(
  _prevState: ExpenseActionState,
  formData: FormData
): Promise<ExpenseActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const rawBudget = String(formData.get("monthly_budget") ?? "").trim();
  let monthlyBudget: number | null = null;
  if (rawBudget !== "") {
    const parsed = Number(rawBudget);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 9_999_999) {
      return { error: "Enter a valid monthly budget amount." };
    }
    monthlyBudget = Math.round(parsed * 100) / 100;
  }

  const rawCurrency = String(formData.get("currency") ?? "MYR").trim();
  const currency = VALID_CURRENCIES.has(rawCurrency) ? rawCurrency : "MYR";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to update your budget." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      monthly_budget: monthlyBudget,
      currency,
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateExpenseViews();
  return { success: true };
}
