import type { ExpenseCategory } from "@/types";

export const EXPENSE_CATEGORIES: {
  value: ExpenseCategory;
  label: string;
  barClass: string;
  badgeClass: string;
}[] = [
  {
    value: "food",
    label: "Food & Drinks",
    barClass: "bg-amber-500",
    badgeClass:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    value: "transport",
    label: "Transport",
    barClass: "bg-sky-500",
    badgeClass:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  {
    value: "books",
    label: "Books & Supplies",
    barClass: "bg-indigo-500",
    badgeClass:
      "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  {
    value: "housing",
    label: "Housing & Utilities",
    barClass: "bg-emerald-500",
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    value: "subscriptions",
    label: "Subscriptions",
    barClass: "bg-violet-500",
    badgeClass:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  {
    value: "other",
    label: "Other",
    barClass: "bg-slate-500",
    badgeClass:
      "border-slate-500/25 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  },
];

export const CURRENCIES = [
  { code: "MYR", symbol: "RM", label: "MYR (RM)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "SGD", symbol: "S$", label: "SGD (S$)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "AUD", symbol: "A$", label: "AUD (A$)" },
  { code: "IDR", symbol: "Rp", label: "IDR (Rp)" },
] as const;

export function getExpenseCategory(category: string | null | undefined) {
  return (
    EXPENSE_CATEGORIES.find((item) => item.value === category) ??
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

export function formatMoney(amount: number, currencyCode = "MYR"): string {
  const currency =
    CURRENCIES.find((c) => c.code === currencyCode) ?? CURRENCIES[0];
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currency.symbol} ${formatted}`;
}
