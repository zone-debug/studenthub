"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  FileText,
  LayoutDashboard,
  Monitor,
  Moon,
  Search,
  Settings,
  Sun,
  Wallet,
} from "lucide-react";
import type { CoursePreview } from "@/types";
import { getCourseColor } from "@/features/courses/constants";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface CommandPaletteAssignment {
  id: string;
  title: string;
  status: string;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courses: CoursePreview[];
  assignments: CommandPaletteAssignment[];
}

interface PaletteItem {
  id: string;
  group: "Pages" | "Courses" | "Open Assignments" | "Theme";
  label: string;
  subtitle?: string;
  keywords?: string;
  dotClass?: string;
  icon: typeof LayoutDashboard;
  onSelect: () => void;
}

function setThemePreference(choice: "system" | "light" | "dark") {
  try {
    if (choice === "system") {
      localStorage.removeItem("color-scheme");
    } else {
      localStorage.setItem("color-scheme", choice);
    }
  } catch {
    // Ignore storage errors
  }

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = choice === "system" ? "light dark" : choice;
  }

  const isDark =
    choice === "dark" ||
    (choice === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
}

export function CommandPalette({
  open,
  onOpenChange,
  courses,
  assignments,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQuery("");
      setActiveIndex(0);
    }
    onOpenChange(nextOpen);
  };

  const allItems = useMemo<PaletteItem[]>(() => {
    const navigate = (href: string) => {
      handleOpenChange(false);
      router.push(href);
    };

    const pages: PaletteItem[] = [
      {
        id: "nav-overview",
        group: "Pages",
        label: "Overview",
        subtitle: "Dashboard snapshot",
        icon: LayoutDashboard,
        onSelect: () => navigate("/dashboard"),
      },
      {
        id: "nav-courses",
        group: "Pages",
        label: "Courses",
        subtitle: "Manage your semester classes",
        icon: BookOpen,
        onSelect: () => navigate("/dashboard/courses"),
      },
      {
        id: "nav-assignments",
        group: "Pages",
        label: "Assignments",
        subtitle: "Deadlines & tasks",
        icon: CheckSquare,
        onSelect: () => navigate("/dashboard/assignments"),
      },
      {
        id: "nav-calendar",
        group: "Pages",
        label: "Calendar",
        subtitle: "Monthly deadline schedule",
        icon: Calendar,
        onSelect: () => navigate("/dashboard/calendar"),
      },
      {
        id: "nav-notes",
        group: "Pages",
        label: "Notes",
        subtitle: "Lecture notes & study guides",
        icon: FileText,
        onSelect: () => navigate("/dashboard/notes"),
      },
      {
        id: "nav-focus",
        group: "Pages",
        label: "Focus Timer",
        subtitle: "Pomodoro intervals & history",
        icon: Clock,
        onSelect: () => navigate("/dashboard/focus"),
      },
      {
        id: "nav-expenses",
        group: "Pages",
        label: "Expenses",
        subtitle: "Student budget & spending",
        keywords: "money budget spending finance",
        icon: Wallet,
        onSelect: () => navigate("/dashboard/expenses"),
      },
      {
        id: "nav-settings",
        group: "Pages",
        label: "Settings",
        subtitle: "Profile & appearance",
        icon: Settings,
        onSelect: () => navigate("/dashboard/settings"),
      },
    ];

    const courseItems: PaletteItem[] = courses.map((course) => {
      const color = getCourseColor(course.color);
      return {
        id: `course-${course.id}`,
        group: "Courses",
        label: `${course.code} — ${course.title}`,
        subtitle: "Filter assignments",
        keywords: `${course.code} ${course.title}`,
        dotClass: color.dotClass,
        icon: BookOpen,
        onSelect: () => navigate(`/dashboard/assignments?course=${course.id}`),
      };
    });

    const assignmentItems: PaletteItem[] = assignments.map((item) => ({
      id: `assignment-${item.id}`,
      group: "Open Assignments",
      label: item.title,
      subtitle: item.status === "in_progress" ? "In progress" : "To do",
      icon: CheckSquare,
      onSelect: () => navigate("/dashboard/assignments"),
    }));

    const themeItems: PaletteItem[] = [
      {
        id: "theme-light",
        group: "Theme",
        label: "Switch to Light theme",
        keywords: "appearance color mode",
        icon: Sun,
        onSelect: () => {
          setThemePreference("light");
          handleOpenChange(false);
        },
      },
      {
        id: "theme-dark",
        group: "Theme",
        label: "Switch to Dark theme",
        keywords: "appearance color mode",
        icon: Moon,
        onSelect: () => {
          setThemePreference("dark");
          handleOpenChange(false);
        },
      },
      {
        id: "theme-system",
        group: "Theme",
        label: "Use System theme",
        keywords: "appearance color mode auto",
        icon: Monitor,
        onSelect: () => {
          setThemePreference("system");
          handleOpenChange(false);
        },
      },
    ];

    return [...pages, ...courseItems, ...assignmentItems, ...themeItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses, assignments, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((item) => {
      const haystack =
        `${item.label} ${item.subtitle ?? ""} ${item.keywords ?? ""} ${item.group}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [allItems, query]);

  const safeActiveIndex =
    filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[safeActiveIndex]?.onSelect();
    }
  };

  const groups = useMemo(() => {
    const map = new Map<PaletteItem["group"], PaletteItem[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Command Palette</DialogTitle>
          <DialogDescription>
            Quickly navigate pages, courses, assignments, and theme settings.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-3">
          <Search
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a page, course, assignment, or theme..."
            aria-label="Search commands"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
            Esc
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              No matching commands found.
            </p>
          ) : (
            <div className="space-y-3">
              {groups.map(([groupName, items]) => (
                <div key={groupName} className="space-y-1">
                  <p className="px-2.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    {groupName}
                  </p>
                  <ul role="listbox" aria-label={groupName} className="space-y-0.5">
                    {items.map((item) => {
                      const flatIndex = filtered.indexOf(item);
                      const isActive = flatIndex === safeActiveIndex;
                      const Icon = item.icon;

                      return (
                        <li key={item.id} role="option" aria-selected={isActive}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            onClick={item.onSelect}
                            className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                              isActive
                                ? "bg-accent text-accent-foreground"
                                : "text-foreground hover:bg-accent/60"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {item.dotClass ? (
                                <span
                                  className={`size-2 shrink-0 rounded-full ${item.dotClass}`}
                                  aria-hidden="true"
                                />
                              ) : (
                                <Icon
                                  className="size-4 shrink-0 text-muted-foreground"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate font-medium">
                                {item.label}
                              </span>
                            </span>
                            {item.subtitle && (
                              <span className="shrink-0 text-xs text-muted-foreground">
                                {item.subtitle}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/40 px-3.5 py-2 text-[11px] text-muted-foreground">
          <span>↑↓ Navigate · ↵ Select</span>
          <span>Ctrl+K / ⌘K</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
