"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Loader2, Pencil, Plus } from "lucide-react";
import type { CoursePreview, NoteWithCourse } from "@/types";
import {
  createNote,
  updateNote,
  type NoteActionState,
} from "@/features/notes/actions";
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

interface NoteFormDialogProps {
  courses: CoursePreview[];
  note?: NoteWithCourse;
  defaultCourseId?: string;
  triggerLabel?: string;
}

const initialState: NoteActionState = {};

const selectClasses =
  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30";

export function NoteFormDialog({
  courses,
  note,
  defaultCourseId,
  triggerLabel,
}: NoteFormDialogProps) {
  const isEditing = Boolean(note);
  const [open, setOpen] = useState(false);
  const action = isEditing ? updateNote : createNote;
  const [state, formAction, isPending] = useActionState(
    async (prevState: NoteActionState, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success) {
        setOpen(false);
      }
      return result;
    },
    initialState
  );

  const idPrefix = note?.id ?? "new";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEditing ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Edit ${note?.title}`}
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
            <span>{triggerLabel ?? "New note"}</span>
          </>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit note" : "New note"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your lecture notes, summaries, or study guide."
              : "Capture lecture notes, key concepts, or exam prep outlines."}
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
          {note && <input type="hidden" name="id" value={note.id} />}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`note-title-${idPrefix}`}>Title</Label>
              <Input
                id={`note-title-${idPrefix}`}
                name="title"
                required
                defaultValue={note?.title ?? ""}
                placeholder="Lecture 4: Dynamic Programming"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`note-course-${idPrefix}`}>Course</Label>
              <select
                id={`note-course-${idPrefix}`}
                name="course_id"
                defaultValue={note?.course_id ?? defaultCourseId ?? ""}
                className={selectClasses}
              >
                <option value="">General</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`note-content-${idPrefix}`}>Content</Label>
            <Textarea
              id={`note-content-${idPrefix}`}
              name="content"
              rows={10}
              defaultValue={note?.content ?? ""}
              placeholder="Write your notes here (plain text or Markdown)..."
              className="font-mono text-xs leading-relaxed"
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
              {isEditing ? "Save note" : "Create note"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
