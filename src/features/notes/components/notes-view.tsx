"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  FileText,
  Pin,
  PinOff,
  Search,
  Trash2,
} from "lucide-react";
import type { CoursePreview, NoteWithCourse } from "@/types";
import { deleteNote, toggleNotePin } from "@/features/notes/actions";
import { NoteFormDialog } from "@/features/notes/components/note-form-dialog";
import { getCourseColor } from "@/features/courses/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface NotesViewProps {
  notes: NoteWithCourse[];
  courses: CoursePreview[];
  schemaError?: string | null;
}

function formatUpdatedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function NoteCard({
  note,
  courses,
}: {
  note: NoteWithCourse;
  courses: CoursePreview[];
}) {
  const [isPending, startTransition] = useTransition();
  const courseColor = note.course ? getCourseColor(note.course.color) : null;

  const handleTogglePin = () => {
    startTransition(async () => {
      await toggleNotePin(note.id, !note.pinned);
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deleteNote(note.id);
    });
  };

  return (
    <Card
      className={`group flex flex-col border-border/80 bg-card shadow-none transition-colors hover:border-border ${
        isPending ? "opacity-60" : ""
      }`}
    >
      <CardHeader className="space-y-2 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {note.course && courseColor ? (
              <Badge
                variant="outline"
                className={`gap-1 font-mono text-[10px] ${courseColor.badgeClass}`}
              >
                <span
                  className={`size-1.5 rounded-full ${courseColor.dotClass}`}
                  aria-hidden="true"
                />
                {note.course.code}
              </Badge>
            ) : (
              <Badge variant="secondary" className="text-[10px]">
                General
              </Badge>
            )}
            {note.pinned && (
              <Badge variant="outline" className="gap-1 text-[10px]">
                <Pin className="size-2.5" aria-hidden="true" />
                Pinned
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              disabled={isPending}
              onClick={handleTogglePin}
              aria-label={note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
              title={note.pinned ? "Unpin note" : "Pin note"}
              className="text-muted-foreground hover:text-foreground"
            >
              {note.pinned ? (
                <PinOff className="size-3.5" aria-hidden="true" />
              ) : (
                <Pin className="size-3.5" aria-hidden="true" />
              )}
            </Button>
            <NoteFormDialog courses={courses} note={note} />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              disabled={isPending}
              onClick={handleDelete}
              aria-label={`Delete ${note.title}`}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <CardTitle className="line-clamp-1 text-base font-semibold tracking-tight">
          {note.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <p className="line-clamp-4 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
          {note.content.trim() || "No content yet — click edit to start writing."}
        </p>

        <p className="border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
          Updated {formatUpdatedAt(note.updated_at)}
        </p>
      </CardContent>
    </Card>
  );
}

export function NotesView({ notes, courses, schemaError }: NotesViewProps) {
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((note) => {
      if (courseFilter && note.course_id !== courseFilter) return false;
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        (note.course?.code.toLowerCase().includes(q) ?? false)
      );
    });
  }, [notes, query, courseFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Notes</h1>
          <p className="text-sm text-muted-foreground">
            Capture lecture notes, formulas, and exam summaries linked to your
            courses.
          </p>
        </div>
        <NoteFormDialog
          courses={courses}
          defaultCourseId={courseFilter || undefined}
        />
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
                supabase/migrations/0003_notes_and_focus_sessions.sql
              </code>{" "}
              in your Supabase SQL Editor to enable Notes and Focus Timer
              history.
            </p>
          </div>
        </div>
      )}

      {/* Search & Course filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            className="h-8 pl-8 text-xs"
          />
        </div>

        <select
          aria-label="Filter notes by course"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <option value="">All courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} — {course.title}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed border-border/90 bg-card/50 shadow-none">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-sm font-medium text-foreground">
              {notes.length === 0 ? "No notes yet" : "No matching notes"}
            </h2>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {notes.length === 0
                ? "Create your first study note to organize lecture takeaways and exam prep."
                : "Try adjusting your search query or course filter."}
            </p>
            {notes.length === 0 && (
              <div className="mt-5">
                <NoteFormDialog
                  courses={courses}
                  defaultCourseId={courseFilter || undefined}
                  triggerLabel="Create your first note"
                />
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((note) => (
            <NoteCard key={note.id} note={note} courses={courses} />
          ))}
        </div>
      )}
    </div>
  );
}
