"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "color-scheme";
type ExplicitScheme = "light" | "dark";

function getSystemScheme(): ExplicitScheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredScheme(): ExplicitScheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyScheme(stored: ExplicitScheme | null) {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  const metaValue = stored ?? "light dark";
  if (meta) {
    meta.content = metaValue;
  }
  const resolved = stored ?? getSystemScheme();
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

export function ThemeToggle() {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const syncFromStorage = () => {
      applyScheme(getStoredScheme());
    };

    const handleSystemChange = () => {
      // Never retroactively clear an explicit stored override when OS changes
      if (getStoredScheme() === null) {
        applyScheme(null);
      }
    };

    syncFromStorage();
    mediaQuery.addEventListener("change", handleSystemChange);
    window.addEventListener("storage", syncFromStorage);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemChange);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const handleToggle = () => {
    const system = getSystemScheme();
    const current = getStoredScheme() ?? system;
    const target: ExplicitScheme = current === "dark" ? "light" : "dark";
    const nextStored = target === system ? null : target;

    try {
      if (nextStored === null) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, nextStored);
      }
    } catch {
      // Still apply to the current page even if persistence is blocked
    }

    applyScheme(nextStored);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      title="Toggle color theme"
      className="rounded-lg text-muted-foreground hover:text-foreground"
    >
      <span className="theme-toggle-light-state items-center justify-center">
        <Moon className="size-4" aria-hidden="true" />
        <span className="sr-only">Switch to dark theme</span>
      </span>
      <span className="theme-toggle-dark-state items-center justify-center">
        <Sun className="size-4" aria-hidden="true" />
        <span className="sr-only">Switch to light theme</span>
      </span>
    </Button>
  );
}
