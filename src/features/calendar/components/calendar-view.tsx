"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Circle,
} from "lucide-react";
import type { AssignmentWithCourse, CoursePreview } from "@/types";
import { AssignmentFormDialog } from "@/features/assignments/components/assignment-form-dialog";
import { getCourseColor } from "@/features/courses/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface CalendarViewProps {
  assignments: AssignmentWithCourse[];
  courses: CoursePreview[];
  initialYear: number;
  initialMonth: number; // 0-indexed
  initialDay: number;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isoToDateKey(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatTime(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function CalendarView({
  assignments,
  courses,
  initialYear,
  initialMonth,
  initialDay,
}: CalendarViewProps) {
  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [selectedKey, setSelectedKey] = useState(
    toDateKey(initialYear, initialMonth, initialDay)
  );

  const todayKey = toDateKey(initialYear, initialMonth, initialDay);

  const { byDate, unscheduled } = useMemo(() => {
    const map = new Map<string, AssignmentWithCourse[]>();
    const noDate: AssignmentWithCourse[] = [];

    for (const item of assignments) {
      if (!item.due_at) {
        if (item.status !== "done") {
          noDate.push(item);
        }
        continue;
      }
      const key = isoToDateKey(item.due_at);
      if (!key) continue;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }

    return { byDate: map, unscheduled: noDate };
  }, [assignments]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
    }).format(new Date(viewYear, viewMonth, 1));
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells: {
      key: string;
      day: number;
      inCurrentMonth: boolean;
    }[] = [];

    // Leading days from previous month
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const prevDate = new Date(viewYear, viewMonth - 1, d);
      cells.push({
        key: toDateKey(
          prevDate.getFullYear(),
          prevDate.getMonth(),
          prevDate.getDate()
        ),
        day: d,
        inCurrentMonth: false,
      });
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        key: toDateKey(viewYear, viewMonth, d),
        day: d,
        inCurrentMonth: true,
      });
    }

    // Trailing days to complete 5 or 6 full rows
    const remainder = cells.length % 7;
    const trailing = remainder === 0 ? 0 : 7 - remainder;
    for (let d = 1; d <= trailing; d++) {
      const nextDate = new Date(viewYear, viewMonth + 1, d);
      cells.push({
        key: toDateKey(
          nextDate.getFullYear(),
          nextDate.getMonth(),
          nextDate.getDate()
        ),
        day: d,
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    setViewYear(initialYear);
    setViewMonth(initialMonth);
    setSelectedKey(todayKey);
  };

  const selectedItems = byDate.get(selectedKey) ?? [];

  const selectedDateLabel = useMemo(() => {
    const [y, m, d] = selectedKey.split("-").map(Number);
    if (!y || !m || !d) return selectedKey;
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(new Date(y, m - 1, d));
  }, [selectedKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
          <p className="text-sm text-muted-foreground">
            Visualize assignment deadlines across your semester at a glance.
          </p>
        </div>
        <AssignmentFormDialog courses={courses} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Monthly Grid */}
        <Card className="overflow-hidden border-border/80 bg-card shadow-none lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border/60 py-3">
            <CardTitle className="text-sm font-semibold">
              {monthLabel}
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleToday}
              >
                Today
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handlePrevMonth}
                aria-label="Previous month"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleNextMonth}
                aria-label="Next month"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="grid grid-cols-7 border-b border-border/60 bg-muted/30">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="px-2 py-2 text-center text-[11px] font-medium text-muted-foreground"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {calendarCells.map((cell) => {
                const items = byDate.get(cell.key) ?? [];
                const isToday = cell.key === todayKey;
                const isSelected = cell.key === selectedKey;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedKey(cell.key)}
                    className={`flex min-h-[84px] flex-col items-start gap-1 border-r border-b border-border/50 p-1.5 text-left transition-colors last:border-r-0 hover:bg-muted/40 ${
                      !cell.inCurrentMonth ? "bg-muted/15 text-muted-foreground/60" : ""
                    } ${isSelected ? "bg-accent/60 ring-1 ring-inset ring-foreground/30" : ""}`}
                  >
                    <span
                      className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-medium ${
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : "text-inherit"
                      }`}
                    >
                      {cell.day}
                    </span>

                    <div className="w-full space-y-0.5">
                      {items.slice(0, 2).map((item) => {
                        const color = item.course
                          ? getCourseColor(item.course.color)
                          : null;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center gap-1 truncate rounded px-1 py-0.5 text-[10px] font-medium ${
                              item.status === "done"
                                ? "bg-muted text-muted-foreground line-through"
                                : "bg-background/90 text-foreground ring-1 ring-border/70"
                            }`}
                          >
                            <span
                              className={`size-1.5 shrink-0 rounded-full ${
                                color?.dotClass ?? "bg-foreground/60"
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.title}</span>
                          </div>
                        );
                      })}
                      {items.length > 2 && (
                        <span className="block px-1 text-[10px] text-muted-foreground">
                          +{items.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Selected Day Details */}
        <div className="space-y-4">
          <Card className="border-border/80 bg-card shadow-none">
            <CardHeader className="border-b border-border/60 pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <CalendarIcon className="size-4" aria-hidden="true" />
                {selectedDateLabel}
              </CardTitle>
              <CardDescription className="text-xs">
                {selectedItems.length === 0
                  ? "No deadlines scheduled"
                  : `${selectedItems.length} ${
                      selectedItems.length === 1 ? "assignment" : "assignments"
                    } due`}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              {selectedItems.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-muted-foreground">
                  Clear day. Select another date or add a new assignment.
                </div>
              ) : (
                <ul className="divide-y divide-border/60">
                  {selectedItems.map((item) => {
                    const color = item.course
                      ? getCourseColor(item.course.color)
                      : null;
                    return (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex min-w-0 items-start gap-2">
                          {item.status === "done" ? (
                            <CheckCircle2
                              className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : item.status === "in_progress" ? (
                            <Clock
                              className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0 space-y-1">
                            <p
                              className={`text-xs font-medium ${
                                item.status === "done"
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              }`}
                            >
                              {item.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {item.course && color && (
                                <Badge
                                  variant="outline"
                                  className={`font-mono text-[10px] ${color.badgeClass}`}
                                >
                                  {item.course.code}
                                </Badge>
                              )}
                              <span className="text-[11px] text-muted-foreground">
                                {formatTime(item.due_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <AssignmentFormDialog
                          courses={courses}
                          assignment={item}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {unscheduled.length > 0 && (
            <Card className="border-border/80 bg-card shadow-none">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border/60 pb-2.5">
                <CardTitle className="text-xs font-semibold">
                  No due date ({unscheduled.length})
                </CardTitle>
                <Link
                  href="/dashboard/assignments"
                  className="text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Manage
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                <ul className="divide-y divide-border/60">
                  {unscheduled.slice(0, 4).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
                    >
                      <span className="truncate text-foreground">
                        {item.title}
                      </span>
                      <AssignmentFormDialog
                        courses={courses}
                        assignment={item}
                      />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
