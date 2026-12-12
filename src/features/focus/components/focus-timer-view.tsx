"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { CoursePreview, FocusMode, FocusSessionWithCourse } from "@/types";
import {
  deleteFocusSession,
  logFocusSession,
} from "@/features/focus/actions";
import { getCourseColor } from "@/features/courses/constants";
import { sendBrowserNotification } from "@/features/notifications/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FocusTimerViewProps {
  sessions: FocusSessionWithCourse[];
  courses: CoursePreview[];
  schemaError?: string | null;
}

const PRESETS: Record<FocusMode, { label: string; minutes: number }> = {
  focus: { label: "Focus", minutes: 25 },
  short_break: { label: "Short break", minutes: 5 },
  long_break: { label: "Long break", minutes: 15 },
};

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatSessionTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function FocusTimerView({
  sessions,
  courses,
  schemaError,
}: FocusTimerViewProps) {
  const [mode, setMode] = useState<FocusMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(PRESETS.focus.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [label, setLabel] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalSeconds = PRESETS[mode].minutes * 60;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100)
  );

  // Keep latest values in refs for timer completion callback
  const latestRef = useRef({ mode, courseId, label });
  useEffect(() => {
    latestRef.current = { mode, courseId, label };
  }, [mode, courseId, label]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          const { mode: activeMode, courseId: activeCourse, label: activeLabel } =
            latestRef.current;
          const durationMinutes = PRESETS[activeMode].minutes;

          void sendBrowserNotification(
            `${PRESETS[activeMode].label} complete`,
            activeLabel
              ? `${activeLabel} (${durationMinutes} min logged)`
              : `${durationMinutes} min session logged in StudentHub.`,
            "studenthub-focus-complete"
          );

          startTransition(async () => {
            const result = await logFocusSession({
              mode: activeMode,
              durationMinutes,
              courseId: activeCourse || null,
              label: activeLabel || null,
            });
            if (result.error) {
              setErrorMessage(result.error);
            } else {
              setErrorMessage(null);
              setStatusMessage(
                `Logged ${durationMinutes} min ${PRESETS[activeMode].label.toLowerCase()} session.`
              );
            }
          });

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const handleSelectMode = (nextMode: FocusMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(PRESETS[nextMode].minutes * 60);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(PRESETS[mode].minutes * 60);
    setStatusMessage(null);
  };

  const handleCompleteNow = () => {
    setIsRunning(false);
    const elapsedMinutes = Math.max(
      1,
      Math.round((totalSeconds - secondsLeft) / 60) || PRESETS[mode].minutes
    );
    setErrorMessage(null);
    startTransition(async () => {
      const result = await logFocusSession({
        mode,
        durationMinutes: elapsedMinutes,
        courseId: courseId || null,
        label: label || null,
      });
      if (result.error) {
        setErrorMessage(result.error);
      } else {
        setSecondsLeft(PRESETS[mode].minutes * 60);
        setLabel("");
        setStatusMessage(
          `Logged ${elapsedMinutes} min ${PRESETS[mode].label.toLowerCase()} session.`
        );
      }
    });
  };

  const totalFocusMinutes = sessions
    .filter((s) => s.mode === "focus")
    .reduce((sum, s) => sum + s.duration_minutes, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Focus Timer</h1>
          <p className="text-sm text-muted-foreground">
            Run distraction-free Pomodoro intervals and log your study time.
          </p>
        </div>
        <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
          <Clock className="size-3.5" aria-hidden="true" />
          {totalFocusMinutes} min logged
        </Badge>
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
              in your Supabase SQL Editor to persist Focus Timer history.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Timer Card */}
        <Card className="border-border/80 bg-card shadow-none lg:col-span-3">
          <CardHeader className="space-y-4">
            <div
              role="tablist"
              aria-label="Focus timer mode"
              className="inline-flex w-fit rounded-lg border border-border bg-muted/40 p-0.5"
            >
              {(Object.keys(PRESETS) as FocusMode[]).map((key) => {
                const active = mode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectMode(key)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {PRESETS[key].label}
                  </button>
                );
              })}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="flex flex-col items-center justify-center rounded-xl border border-border/70 bg-background/60 px-6 py-10 text-center">
              <p
                aria-live="off"
                className="font-mono text-6xl font-semibold tracking-tight tabular-nums text-foreground sm:text-7xl"
              >
                {formatClock(secondsLeft)}
              </p>
              <div className="mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => {
                    setStatusMessage(null);
                    setIsRunning((prev) => !prev);
                  }}
                >
                  {isRunning ? (
                    <>
                      <Pause className="size-4" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="size-4" aria-hidden="true" />
                      {secondsLeft < totalSeconds ? "Resume" : "Start"}
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleReset}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Reset
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  disabled={isPending}
                  onClick={handleCompleteNow}
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Log session
                </Button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{errorMessage}</span>
              </div>
            )}

            {statusMessage && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{statusMessage}</span>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="focus-goal">Session goal (optional)</Label>
                <Input
                  id="focus-goal"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Read Chapter 5 & summarize"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="focus-course">Course (optional)</Label>
                <select
                  id="focus-course"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30"
                >
                  <option value="">General study</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.code} — {course.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Session History */}
        <Card className="border-border/80 bg-card shadow-none lg:col-span-2">
          <CardHeader className="border-b border-border/60 pb-3">
            <CardTitle className="text-sm font-semibold">
              Recent sessions
            </CardTitle>
            <CardDescription className="text-xs">
              Your latest completed study intervals
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            {sessions.length === 0 ? (
              <div className="px-6 py-12 text-center text-xs text-muted-foreground">
                No focus sessions logged yet. Start the timer to record your
                first session.
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {sessions.map((session) => {
                  const courseColor = session.course
                    ? getCourseColor(session.course.color)
                    : null;

                  return (
                    <li
                      key={session.id}
                      className="group flex items-start justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-medium text-foreground">
                            {session.label || PRESETS[session.mode].label}
                          </span>
                          {session.course && courseColor && (
                            <Badge
                              variant="outline"
                              className={`font-mono text-[10px] ${courseColor.badgeClass}`}
                            >
                              {session.course.code}
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {session.duration_minutes} min ·{" "}
                          {formatSessionTime(session.completed_at)}
                        </p>
                      </div>

                      <ConfirmDeleteDialog
                        title="Delete focus session?"
                        description={`Remove this ${session.duration_minutes}-minute session from your study history?`}
                        triggerLabel="Delete focus session"
                        disabled={isPending}
                        onConfirm={() => deleteFocusSession(session.id)}
                        triggerClassName="text-muted-foreground opacity-80 transition-opacity hover:text-destructive group-hover:opacity-100"
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
