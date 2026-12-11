"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Loader2, Pencil, Plus } from "lucide-react";
import type { Course } from "@/types";
import {
  createCourse,
  updateCourse,
  type CourseActionState,
} from "@/features/courses/actions";
import { COURSE_COLORS } from "@/features/courses/constants";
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

interface CourseFormDialogProps {
  course?: Course;
  triggerLabel?: string;
}

const initialState: CourseActionState = {};

export function CourseFormDialog({
  course,
  triggerLabel,
}: CourseFormDialogProps) {
  const isEditing = Boolean(course);
  const [open, setOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState(course?.color ?? "indigo");
  const action = isEditing ? updateCourse : createCourse;
  const [state, formAction, isPending] = useActionState(
    async (prevState: CourseActionState, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success) {
        setOpen(false);
      }
      return result;
    },
    initialState
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEditing ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Edit ${course?.code}`}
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
            <span>{triggerLabel ?? "New course"}</span>
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit course" : "Add a new course"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your course details and accent color."
              : "Organize your semester by adding a course to your workspace."}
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
          {course && <input type="hidden" name="id" value={course.id} />}
          <input type="hidden" name="color" value={selectedColor} />

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1 space-y-1.5">
              <Label htmlFor={`course-code-${course?.id ?? "new"}`}>Code</Label>
              <Input
                id={`course-code-${course?.id ?? "new"}`}
                name="code"
                required
                defaultValue={course?.code ?? ""}
                placeholder="CS 101"
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor={`course-title-${course?.id ?? "new"}`}>
                Course title
              </Label>
              <Input
                id={`course-title-${course?.id ?? "new"}`}
                name="title"
                required
                defaultValue={course?.title ?? ""}
                placeholder="Data Structures & Algorithms"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor={`course-instructor-${course?.id ?? "new"}`}>
                Instructor
              </Label>
              <Input
                id={`course-instructor-${course?.id ?? "new"}`}
                name="instructor"
                defaultValue={course?.instructor ?? ""}
                placeholder="Prof. Ada Lovelace"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`course-term-${course?.id ?? "new"}`}>Term</Label>
              <Input
                id={`course-term-${course?.id ?? "new"}`}
                name="term"
                defaultValue={course?.term ?? ""}
                placeholder="Fall 2026"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1 space-y-1.5">
              <Label htmlFor={`course-credits-${course?.id ?? "new"}`}>
                Credits
              </Label>
              <Input
                id={`course-credits-${course?.id ?? "new"}`}
                name="credits"
                type="number"
                step="0.5"
                min="0"
                max="20"
                defaultValue={course?.credits ?? ""}
                placeholder="3.0"
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <span className="text-sm leading-none font-medium">
                Accent color
              </span>
              <div
                role="radiogroup"
                aria-label="Course accent color"
                className="flex flex-wrap items-center gap-2 pt-1.5"
              >
                {COURSE_COLORS.map((swatch) => {
                  const isSelected = selectedColor === swatch.value;
                  return (
                    <button
                      key={swatch.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={swatch.label}
                      onClick={() => setSelectedColor(swatch.value)}
                      className={`flex size-6 items-center justify-center rounded-full border transition-transform ${
                        isSelected
                          ? "scale-110 border-foreground ring-2 ring-ring/50"
                          : "border-transparent hover:scale-105"
                      }`}
                    >
                      <span
                        className={`size-4 rounded-full ${swatch.dotClass}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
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
              {isEditing ? "Save changes" : "Create course"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
