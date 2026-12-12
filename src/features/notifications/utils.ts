export interface ReminderAssignment {
  id: string;
  title: string;
  status: string;
  priority?: string;
  due_at: string | null;
}

const PREF_KEY = "studenthub-reminders-enabled";
const NOTIFIED_PREFIX = "studenthub-notified-";
const DAY_MS = 24 * 60 * 60 * 1000;

export function classifyDueAssignments(
  assignments: ReminderAssignment[],
  nowMs: number
) {
  const overdue: ReminderAssignment[] = [];
  const dueSoon: ReminderAssignment[] = [];

  for (const item of assignments) {
    if (item.status === "done" || !item.due_at) continue;
    const dueMs = new Date(item.due_at).getTime();
    if (Number.isNaN(dueMs)) continue;

    if (dueMs < nowMs) {
      overdue.push(item);
    } else if (dueMs <= nowMs + DAY_MS) {
      dueSoon.push(item);
    }
  }

  return { overdue, dueSoon };
}

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getNotificationsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(PREF_KEY) === "true";
  } catch {
    return false;
  }
}

export function setNotificationsEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PREF_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage access errors
  }
}

export async function requestNotificationPermission(): Promise<
  NotificationPermission | "unsupported"
> {
  if (!isNotificationSupported()) return "unsupported";
  if (Notification.permission === "granted") {
    setNotificationsEnabled(true);
    return "granted";
  }
  const result = await Notification.requestPermission();
  if (result === "granted") {
    setNotificationsEnabled(true);
  }
  return result;
}

export async function sendBrowserNotification(
  title: string,
  body: string,
  tag?: string
): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  if (Notification.permission !== "granted") return false;
  if (!getNotificationsEnabled()) return false;

  const options: NotificationOptions = {
    body,
    icon: "/pwa-icon/192",
    badge: "/pwa-icon/192",
    tag,
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, options);
        return true;
      }
    }
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

export function hasNotifiedToday(key: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    const today = new Date().toISOString().slice(0, 10);
    return localStorage.getItem(`${NOTIFIED_PREFIX}${key}`) === today;
  } catch {
    return false;
  }
}

export function markNotifiedToday(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem(`${NOTIFIED_PREFIX}${key}`, today);
  } catch {
    // Ignore storage access errors
  }
}
