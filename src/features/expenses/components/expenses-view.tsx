"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  PieChart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { Expense, ExpenseCategory } from "@/types";
import { deleteExpense } from "@/features/expenses/actions";
import {
  EXPENSE_CATEGORIES,
  formatMoney,
  getExpenseCategory,
} from "@/features/expenses/constants";
import { BudgetDialog } from "@/features/expenses/components/budget-dialog";
import { ExpenseFormDialog } from "@/features/expenses/components/expense-form-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";

interface ExpensesViewProps {
  expenses: Expense[];
  monthlyBudget: number | null;
  currency: string;
  todayIso: string; // YYYY-MM-DD
  schemaError?: string | null;
}

function formatSpentDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(y, m - 1, d));
}

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, 1));
}

export function ExpensesView({
  expenses,
  monthlyBudget,
  currency,
  todayIso,
  schemaError,
}: ExpensesViewProps) {
  const currentMonth = todayIso.slice(0, 7); // YYYY-MM
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [categoryFilter, setCategoryFilter] = useState<"" | ExpenseCategory>(
    ""
  );

  const availableMonths = useMemo(() => {
    const set = new Set<string>([currentMonth]);
    for (const item of expenses) {
      if (item.spent_on?.length >= 7) {
        set.add(item.spent_on.slice(0, 7));
      }
    }
    return Array.from(set).sort((a, b) => (a < b ? 1 : -1));
  }, [expenses, currentMonth]);

  const monthExpenses = useMemo(() => {
    return expenses.filter((item) => item.spent_on.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  const filtered = useMemo(() => {
    if (!categoryFilter) return monthExpenses;
    return monthExpenses.filter((item) => item.category === categoryFilter);
  }, [monthExpenses, categoryFilter]);

  const monthTotal = useMemo(() => {
    return monthExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
  }, [monthExpenses]);

  const todayTotal = useMemo(() => {
    return expenses
      .filter((item) => item.spent_on === todayIso)
      .reduce((sum, item) => sum + Number(item.amount), 0);
  }, [expenses, todayIso]);

  const categoryBreakdown = useMemo(() => {
    const totals = new Map<ExpenseCategory, number>();
    for (const item of monthExpenses) {
      totals.set(
        item.category,
        (totals.get(item.category) ?? 0) + Number(item.amount)
      );
    }

    return EXPENSE_CATEGORIES.map((cat) => {
      const total = totals.get(cat.value) ?? 0;
      const percent = monthTotal > 0 ? Math.round((total / monthTotal) * 100) : 0;
      return { ...cat, total, percent };
    })
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [monthExpenses, monthTotal]);

  const topCategory = categoryBreakdown[0] ?? null;

  const budgetRemaining =
    monthlyBudget !== null ? monthlyBudget - monthTotal : null;
  const budgetPercent =
    monthlyBudget && monthlyBudget > 0
      ? Math.min(100, Math.round((monthTotal / monthlyBudget) * 100))
      : 0;
  const isOverBudget = budgetRemaining !== null && budgetRemaining < 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
          <p className="text-sm text-muted-foreground">
            Track daily student spending and stay within your monthly budget.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <BudgetDialog monthlyBudget={monthlyBudget} currency={currency} />
          <ExpenseFormDialog defaultDate={todayIso} currency={currency} />
        </div>
      </div>

      {schemaError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Database migration needed</p>
            <p className="mt-0.5">
              Run{" "}
              <code className="font-mono">
                supabase/migrations/0004_student_expenses.sql
              </code>{" "}
              in your Supabase SQL Editor to enable Student Expenses tracking.
            </p>
          </div>
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80 bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              {formatMonthLabel(selectedMonth)}
            </CardDescription>
            <Wallet className="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {formatMoney(monthTotal, currency)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {monthExpenses.length}{" "}
              {monthExpenses.length === 1 ? "entry" : "entries"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              Monthly budget
            </CardDescription>
            <TrendingUp
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            {monthlyBudget !== null ? (
              <>
                <p
                  className={`text-2xl font-semibold tracking-tight tabular-nums ${
                    isOverBudget
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-foreground"
                  }`}
                >
                  {formatMoney(Math.abs(budgetRemaining ?? 0), currency)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {isOverBudget ? "Over" : "Left"} of{" "}
                  {formatMoney(monthlyBudget, currency)}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isOverBudget ? "bg-rose-500" : "bg-primary"
                    }`}
                    style={{ width: `${budgetPercent}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                <p className="text-lg font-medium text-muted-foreground">
                  Not set
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Click Budget above to set a monthly limit
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              Spent today
            </CardDescription>
            <Calendar
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {formatMoney(todayTotal, currency)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {formatSpentDate(todayIso)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              Top category
            </CardDescription>
            <PieChart
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            {topCategory ? (
              <>
                <p className="truncate text-lg font-semibold tracking-tight">
                  {topCategory.label}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {formatMoney(topCategory.total, currency)} ({topCategory.percent}
                  %)
                </p>
              </>
            ) : (
              <p className="text-lg font-medium text-muted-foreground">—</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category breakdown + Filters + Expense list */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              aria-label="Filter expenses by month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {availableMonths.map((ym) => (
                <option key={ym} value={ym}>
                  {formatMonthLabel(ym)}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter expenses by category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as "" | ExpenseCategory)
              }
              className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <option value="">All categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <Card className="border-dashed border-border/90 bg-card/50 shadow-none">
              <CardContent className="flex flex-col items-center justify-center py-14 text-center">
                <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
                  <Wallet className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-sm font-medium text-foreground">
                  No expenses logged
                </h2>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Record your meals, transport, or study supplies to keep an eye
                  on your monthly budget.
                </p>
                <div className="mt-5">
                  <ExpenseFormDialog
                    defaultDate={todayIso}
                    currency={currency}
                    triggerLabel="Add your first expense"
                  />
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="overflow-hidden border-border/80 bg-card shadow-none">
              <div className="divide-y divide-border/60">
                {filtered.map((expense) => {
                  const category = getExpenseCategory(expense.category);
                  return (
                    <div
                      key={expense.id}
                      className="group flex items-start justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-muted/35"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            {expense.title}
                          </p>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${category.badgeClass}`}
                          >
                            {category.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatSpentDate(expense.spent_on)}
                          {expense.notes ? ` · ${expense.notes}` : ""}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                          {formatMoney(Number(expense.amount), currency)}
                        </span>
                        <div className="flex items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
                          <ExpenseFormDialog
                            expense={expense}
                            defaultDate={todayIso}
                            currency={currency}
                          />
                          <ConfirmDeleteDialog
                            title="Delete expense?"
                            description={`Remove "${expense.title}" (${formatMoney(Number(expense.amount), currency)}) from your expense log?`}
                            triggerLabel={`Delete ${expense.title}`}
                            onConfirm={() => deleteExpense(expense.id)}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>

        {/* Category breakdown card */}
        <Card className="h-fit border-border/80 bg-card shadow-none">
          <CardHeader className="border-b border-border/60 pb-3">
            <CardTitle className="text-sm font-semibold">
              Spending breakdown
            </CardTitle>
            <CardDescription className="text-xs">
              {formatMonthLabel(selectedMonth)} by category
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {categoryBreakdown.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No spending data for this month yet.
              </p>
            ) : (
              <div className="space-y-3.5">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.value} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">
                        {cat.label}
                      </span>
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {formatMoney(cat.total, currency)} ({cat.percent}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${cat.barClass}`}
                        style={{ width: `${cat.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
