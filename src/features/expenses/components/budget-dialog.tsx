"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Loader2, SlidersHorizontal } from "lucide-react";
import {
  updateBudgetSettings,
  type ExpenseActionState,
} from "@/features/expenses/actions";
import { CURRENCIES } from "@/features/expenses/constants";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BudgetDialogProps {
  monthlyBudget: number | null;
  currency: string;
}

const initialState: ExpenseActionState = {};

export function BudgetDialog({ monthlyBudget, currency }: BudgetDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    async (prevState: ExpenseActionState, formData: FormData) => {
      const result = await updateBudgetSettings(prevState, formData);
      if (result.success) {
        setOpen(false);
      }
      return result;
    },
    initialState
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        <span>Budget</span>
      </DialogTrigger>

      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Monthly budget</DialogTitle>
          <DialogDescription>
            Set your target spending limit and preferred currency.
          </DialogDescription>
        </DialogHeader>

        {state.error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <AlertCircle
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>{state.error}</span>
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="budget-currency">Currency</Label>
            <select
              id="budget-currency"
              name="currency"
              defaultValue={currency}
              className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30"
            >
              {CURRENCIES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budget-amount">Monthly budget limit</Label>
            <Input
              id="budget-amount"
              name="monthly_budget"
              type="number"
              step="1"
              min="0"
              defaultValue={monthlyBudget ?? ""}
              placeholder="800"
            />
            <p className="text-[11px] text-muted-foreground">
              Leave blank if you prefer not to set a limit.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              Save budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
