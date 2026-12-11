"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Loader2, Pencil, Plus } from "lucide-react";
import type { Expense } from "@/types";
import {
  createExpense,
  updateExpense,
  type ExpenseActionState,
} from "@/features/expenses/actions";
import { EXPENSE_CATEGORIES } from "@/features/expenses/constants";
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
import { Textarea } from "@/components/ui/textarea";

interface ExpenseFormDialogProps {
  expense?: Expense;
  defaultDate: string;
  currency: string;
  triggerLabel?: string;
}

const initialState: ExpenseActionState = {};

const selectClasses =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30";

export function ExpenseFormDialog({
  expense,
  defaultDate,
  currency,
  triggerLabel,
}: ExpenseFormDialogProps) {
  const isEditing = Boolean(expense);
  const [open, setOpen] = useState(false);
  const action = isEditing ? updateExpense : createExpense;
  const [state, formAction, isPending] = useActionState(
    async (prevState: ExpenseActionState, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success) {
        setOpen(false);
      }
      return result;
    },
    initialState
  );

  const idPrefix = expense?.id ?? "new";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEditing ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Edit ${expense?.title}`}
            />
          ) : (
            <Button type="button" size="sm" />
          )
        }
      >
        {isEditing ? (
          <Pencil className="size-3.5" aria-hidden="true" />
        ) : (
          <>
            <Plus className="size-4" aria-hidden="true" />
            <span>{triggerLabel ?? "Add expense"}</span>
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit expense" : "Log an expense"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the amount, category, or date for this expense."
              : "Record your spending to stay on top of your student budget."}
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
          {expense && <input type="hidden" name="id" value={expense.id} />}

          <div className="space-y-1.5">
            <Label htmlFor={`expense-title-${idPrefix}`}>Description</Label>
            <Input
              id={`expense-title-${idPrefix}`}
              name="title"
              required
              defaultValue={expense?.title ?? ""}
              placeholder="Campus lunch, bus pass, textbook..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor={`expense-amount-${idPrefix}`}>
                Amount ({currency})
              </Label>
              <Input
                id={`expense-amount-${idPrefix}`}
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                defaultValue={expense?.amount ?? ""}
                placeholder="12.50"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`expense-date-${idPrefix}`}>Date</Label>
              <Input
                id={`expense-date-${idPrefix}`}
                name="spent_on"
                type="date"
                required
                defaultValue={expense?.spent_on ?? defaultDate}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`expense-category-${idPrefix}`}>Category</Label>
            <select
              id={`expense-category-${idPrefix}`}
              name="category"
              defaultValue={expense?.category ?? "food"}
              className={selectClasses}
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`expense-notes-${idPrefix}`}>
              Notes (optional)
            </Label>
            <Textarea
              id={`expense-notes-${idPrefix}`}
              name="notes"
              rows={2}
              defaultValue={expense?.notes ?? ""}
              placeholder="Optional receipt details or split info..."
            />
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
              {isEditing ? "Save changes" : "Add expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
