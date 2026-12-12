"use client";

import { useActionState, useEffect, useState } from "react";
import {
  AlertCircle,
  BellOff,
  BellRing,
  CheckCircle2,
  Loader2,
  Monitor,
  Moon,
  Send,
  Sun,
} from "lucide-react";
import type { Profile } from "@/types";
import {
  getNotificationsEnabled,
  isNotificationSupported,
  requestNotificationPermission,
  sendBrowserNotification,
  setNotificationsEnabled,
} from "@/features/notifications/utils";
import {
  updateProfile,
  type ProfileActionState,
} from "@/features/settings/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SettingsViewProps {
  email: string;
  profile: Profile | null;
}

const initialState: ProfileActionState = {};

const COMMON_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Kuala_Lumpur",
  "Asia/Tokyo",
  "Australia/Sydney",
];

type ThemeChoice = "system" | "light" | "dark";
const STORAGE_KEY = "color-scheme";

function getSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredTheme(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === "light" || val === "dark") return val;
  } catch {
    // Ignore storage access errors
  }
  return "system";
}

function applyThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === "system") {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, choice);
    }
  } catch {
    // Still apply visually even if storage is blocked
  }

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = choice === "system" ? "light dark" : choice;
  }

  const resolved = choice === "system" ? getSystemScheme() : choice;
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

function AppearanceCard() {
  const [choice, setChoice] = useState<ThemeChoice>(() => readStoredTheme());
  const [systemScheme, setSystemScheme] = useState<"light" | "dark">(() =>
    getSystemScheme()
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = () => {
      setSystemScheme(mq.matches ? "dark" : "light");
    };
    const onStorage = () => {
      setChoice(readStoredTheme());
    };
    mq.addEventListener("change", onMediaChange);
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const options: {
    value: ThemeChoice;
    label: string;
    detail: string;
    icon: typeof Monitor;
  }[] = [
    {
      value: "system",
      label: "System",
      detail: `Currently ${systemScheme}`,
      icon: Monitor,
    },
    {
      value: "light",
      label: "Light",
      detail: "Always light",
      icon: Sun,
    },
    {
      value: "dark",
      label: "Dark",
      detail: "Always dark",
      icon: Moon,
    },
  ];

  return (
    <Card className="border-border/80 bg-card shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Appearance</CardTitle>
        <CardDescription className="text-xs">
          Choose how StudentHub looks on this device. System follows your OS
          setting automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="radiogroup"
          aria-label="Color theme preference"
          className="grid gap-3 sm:grid-cols-3"
        >
          {options.map((opt) => {
            const Icon = opt.icon;
            const active = choice === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setChoice(opt.value);
                  applyThemeChoice(opt.value);
                }}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                  active
                    ? "border-foreground bg-accent/70 text-foreground"
                    : "border-border/80 bg-background/60 text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">
                    {opt.label}
                  </span>
                  <span
                    suppressHydrationWarning
                    className="block text-[11px] text-muted-foreground"
                  >
                    {opt.detail}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function NotificationsCard() {
  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >(() =>
    isNotificationSupported() ? Notification.permission : "unsupported"
  );
  const [enabled, setEnabled] = useState(
    () =>
      isNotificationSupported() &&
      Notification.permission === "granted" &&
      getNotificationsEnabled()
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleToggle = async () => {
    setFeedback(null);
    if (enabled) {
      setNotificationsEnabled(false);
      setEnabled(false);
      setFeedback("Reminder notifications muted on this device.");
      return;
    }

    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === "granted") {
      setEnabled(true);
      setFeedback("Reminder notifications enabled for this device.");
    } else if (result === "denied") {
      setFeedback(
        "Notifications are blocked by your browser. Allow them in site settings to enable reminders."
      );
    }
  };

  const handleTest = async () => {
    setFeedback(null);
    const sent = await sendBrowserNotification(
      "StudentHub Test Reminder",
      "Your deadline and Pomodoro focus alerts are working.",
      "studenthub-test-reminder"
    );
    setFeedback(
      sent
        ? "Test notification sent."
        : "Enable notifications first to send a test alert."
    );
  };

  return (
    <Card className="border-border/80 bg-card shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Notifications</CardTitle>
        <CardDescription className="text-xs">
          Receive alerts for overdue assignments, 24-hour deadlines, and
          completed Focus Timer intervals on this device.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/60 px-4 py-3">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              Deadline &amp; Focus Timer alerts
            </p>
            <p
              suppressHydrationWarning
              className="text-xs text-muted-foreground"
            >
              {permission === "unsupported"
                ? "Not supported in this browser."
                : permission === "denied"
                  ? "Blocked in browser site permissions."
                  : enabled
                    ? "Active on this device."
                    : "Currently off."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {enabled && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleTest}
              >
                <Send className="size-3.5" aria-hidden="true" />
                Send test
              </Button>
            )}
            {permission !== "unsupported" && (
              <Button
                type="button"
                variant={enabled ? "outline" : "default"}
                size="sm"
                disabled={permission === "denied"}
                onClick={handleToggle}
              >
                {enabled ? (
                  <>
                    <BellOff className="size-3.5" aria-hidden="true" />
                    Disable
                  </>
                ) : (
                  <>
                    <BellRing className="size-3.5" aria-hidden="true" />
                    Enable
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {feedback && (
          <p role="status" className="text-xs text-muted-foreground">
            {feedback}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function SettingsView({ email, profile }: SettingsViewProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfile,
    initialState
  );

  const currentTz = profile?.timezone ?? "UTC";
  const timezoneOptions = COMMON_TIMEZONES.includes(currentTz)
    ? COMMON_TIMEZONES
    : [currentTz, ...COMMON_TIMEZONES];

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your student profile and workspace preferences.
        </p>
      </div>

      <Card className="border-border/80 bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Profile</CardTitle>
          <CardDescription className="text-xs">
            Your details are stored privately in PostgreSQL under your account.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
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

          {state.message && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{state.message}</span>
            </div>
          )}

          <form action={formAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="settings-name">Full name</Label>
                <Input
                  id="settings-name"
                  name="full_name"
                  autoComplete="name"
                  defaultValue={profile?.full_name ?? ""}
                  placeholder="Alex Chen"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="settings-email">Email address</Label>
                <Input
                  id="settings-email"
                  type="email"
                  value={email}
                  disabled
                  readOnly
                  className="opacity-70"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="settings-institution">
                  University / School
                </Label>
                <Input
                  id="settings-institution"
                  name="institution"
                  defaultValue={profile?.institution ?? ""}
                  placeholder="University of Malaya"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="settings-major">Major / Field of study</Label>
                <Input
                  id="settings-major"
                  name="major"
                  defaultValue={profile?.major ?? ""}
                  placeholder="Computer Science"
                />
              </div>
            </div>

            <div className="max-w-xs space-y-1.5">
              <Label htmlFor="settings-timezone">Timezone</Label>
              <select
                id="settings-timezone"
                name="timezone"
                defaultValue={currentTz}
                className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end border-t border-border/60 pt-4">
              <Button type="submit" size="sm" disabled={isPending}>
                {isPending && (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                Save profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <AppearanceCard />
      <NotificationsCard />
    </div>
  );
}
