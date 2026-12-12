"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  BellOff,
  BellRing,
  CalendarClock,
  CheckCircle2,
} from "lucide-react";
import {
  classifyDueAssignments,
  getNotificationsEnabled,
  hasNotifiedToday,
  isNotificationSupported,
  markNotifiedToday,
  requestNotificationPermission,
  sendBrowserNotification,
  setNotificationsEnabled,
  type ReminderAssignment,
} from "@/features/notifications/utils";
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

interface NotificationBellProps {
  assignments: ReminderAssignment[];
  nowMs: number;
}

function formatDueTime(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function NotificationBell({
  assignments,
  nowMs,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(
    () =>
      isNotificationSupported() &&
      Notification.permission === "granted" &&
      getNotificationsEnabled()
  );
  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >(() =>
    isNotificationSupported() ? Notification.permission : "unsupported"
  );

  const { overdue, dueSoon } = useMemo(
    () => classifyDueAssignments(assignments, nowMs),
    [assignments, nowMs]
  );

  const urgentCount = overdue.length + dueSoon.length;

  useEffect(() => {
    if (!enabled || urgentCount === 0) return;

    const summaryKey = `daily-summary-${urgentCount}`;
    if (hasNotifiedToday(summaryKey)) return;

    const parts: string[] = [];
    if (overdue.length > 0) {
      parts.push(`${overdue.length} overdue`);
    }
    if (dueSoon.length > 0) {
      parts.push(`${dueSoon.length} due within 24h`);
    }

    const topItem = overdue[0] ?? dueSoon[0];
    const body = topItem
      ? `${parts.join(" · ")} — Next: ${topItem.title}`
      : parts.join(" · ");

    void sendBrowserNotification(
      "StudentHub Deadline Reminder",
      body,
      "studenthub-deadline-summary"
    ).then((sent) => {
      if (sent) markNotifiedToday(summaryKey);
    });
  }, [enabled, urgentCount, overdue, dueSoon]);

  const handleToggleNotifications = async () => {
    if (enabled) {
      setNotificationsEnabled(false);
      setEnabled(false);
      return;
    }

    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === "granted") {
      setEnabled(true);
      await sendBrowserNotification(
        "StudentHub reminders enabled",
        "You will be alerted about upcoming assignment deadlines and completed focus sessions.",
        "studenthub-welcome-reminder"
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={
              urgentCount > 0
                ? `Reminders (${urgentCount} urgent)`
                : "Reminders"
            }
            title="Reminders"
            className="relative rounded-lg text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Bell className="size-4" aria-hidden="true" />
        {urgentCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 flex size-2 rounded-full bg-rose-500 ring-2 ring-background"
          />
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="size-4" aria-hidden="true" />
            Deadline Reminders
          </DialogTitle>
          <DialogDescription>
            Assignments that are overdue or due within the next 24 hours.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-72 space-y-4 overflow-y-auto py-1">
          {urgentCount === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-8 text-center">
              <CheckCircle2
                className="size-5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-medium text-foreground">
                All caught up
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                No overdue tasks or deadlines in the next 24 hours.
              </p>
            </div>
          ) : (
            <>
              {overdue.length > 0 && (
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-rose-600 uppercase dark:text-rose-400">
                    <AlertTriangle className="size-3" aria-hidden="true" />
                    Overdue ({overdue.length})
                  </p>
                  <ul className="divide-y divide-border/60 rounded-xl border border-rose-500/25 bg-rose-500/5">
                    {overdue.map((item) => (
                      <li key={item.id}>
                        <Link
                          href="/dashboard/assignments"
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs transition-colors hover:bg-rose-500/10"
                        >
                          <span className="truncate font-medium text-foreground">
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[11px] text-rose-600 dark:text-rose-400">
                            {formatDueTime(item.due_at)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {dueSoon.length > 0 && (
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                    <CalendarClock className="size-3" aria-hidden="true" />
                    Due within 24 hours ({dueSoon.length})
                  </p>
                  <ul className="divide-y divide-border/60 rounded-xl border border-border bg-card">
                    {dueSoon.map((item) => (
                      <li key={item.id}>
                        <Link
                          href="/dashboard/assignments"
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs transition-colors hover:bg-muted/40"
                        >
                          <span className="truncate font-medium text-foreground">
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {formatDueTime(item.due_at)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter className="sm:items-center sm:justify-between">
          {permission === "unsupported" ? (
            <span className="text-[11px] text-muted-foreground">
              Browser notifications unavailable
            </span>
          ) : permission === "denied" ? (
            <span className="text-[11px] text-muted-foreground">
              Blocked in browser settings
            </span>
          ) : (
            <Button
              type="button"
              variant={enabled ? "outline" : "default"}
              size="sm"
              onClick={handleToggleNotifications}
            >
              {enabled ? (
                <>
                  <BellOff className="size-3.5" aria-hidden="true" />
                  Mute alerts
                </>
              ) : (
                <>
                  <BellRing className="size-3.5" aria-hidden="true" />
                  Enable device alerts
                </>
              )}
            </Button>
          )}

          <Link
            href="/dashboard/assignments"
            onClick={() => setOpen(false)}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            View all assignments
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
