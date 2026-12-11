"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Loader2, Pencil, Plus } from "lucide-react";
import type { AssignmentWithCourse, Course } from "@/types";
import {
  createAssignment,
  updateAssignment,
  type AssignmentActionState,
} from "@/features/assignments/actions";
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

interface AssignmentFormDialogProps {
  courses: Pick<Course, "id" | "code" | "title">[];
  assignment?: AssignmentWithCourse;
  defaultCourseId?: string;
  triggerLabel?: string;
}

const initialState: AssignmentActionState = {};

function toLocalDateTimeValue(isoString: string | null | undefined): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

const selectClasses =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30";

export function AssignmentFormDialog({
  courses,
  assignment,
  defaultCourseId,
  triggerLabel,
}: AssignmentFormDialogProps) {
  const isEditing = Boolean(assignment);
  const [open, setOpen] = useState(false);
  const action = isEditing ? updateAssignment : createAssignment;
  const [state, formAction, isPending] = useActionState(
    async (prevState: AssignmentActionState, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success) {
        setOpen(false);
      }
      return result;
    },
    initialState
  );

  const idPrefix = assignment?.id ?? "new";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEditing ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Edit ${assignment?.title}`}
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
            <span>{triggerLabel ?? "New assignment"}</span>
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit assignment" : "New assignment"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update details, priority, status, or due date."
              : "Track homework, labs, exams, and readings across your courses."}
          </DialogDescription>
        </DialogHeader>

        {state.error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{state.error}</span>
          </div>
        )}

        <form action={formAction} className="space-y-4">
          {assignment && (
            <input type="hidden" name="id" value={assignment.id} />
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`assignment-title-${idPrefix}`}>Title</Label>
            <Input
              id={`assignment-title-${idPrefix}`}
              name="title"
              required
              defaultValue={assignment?.title ?? ""}
              placeholder="Problem Set 3: Graph Algorithms"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`assignment-course-${idPrefix}`}>Course</Label>
              <select
                id={`assignment-course-${idPrefix}`}
                name="course_id"
                defaultValue={assignment?.course_id ?? defaultCourseId ?? ""}
                className={selectClasses}
              >
                <option value="">No course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} — {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`assignment-due-${idPrefix}`}>Due date</Label>
              <Input
                id={`assignment-due-${idPrefix}`}
                name="due_at"
                type="datetime-local"
                defaultValue={toLocalDateTimeValue(assignment?.due_at)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor={`assignment-status-${idPrefix}`}>Status</Label>
              <select
                id={`assignment-status-${idPrefix}`}
                name="status"
                defaultValue={assignment?.status ?? "todo"}
                className={selectClasses}
              >
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`assignment-priority-${idPrefix}`}>
                Priority
              </Label>
              <select
                id={`assignment-priority-${idPrefix}`}
                name="priority"
                defaultValue={assignment?.priority ?? "medium"}
                className={selectClasses}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`assignment-desc-${idPrefix}`}>Notes</Label>
            <Textarea
              id={`assignment-desc-${idPrefix}`}
              name="description"
              rows={3}
              defaultValue={assignment?.description ?? ""}
              placeholder="Optional checklist, rubric links, or study notes..."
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
              {isEditing ? "Save changes" : "Create assignment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
