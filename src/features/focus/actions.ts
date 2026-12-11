"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { FocusMode } from "@/types";

export interface FocusActionState {
  error?: string;
  success?: boolean;
}

const VALID_MODES = new Set<FocusMode>(["focus", "short_break", "long_break"]);

function revalidateFocusViews() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/focus");
}

export async function logFocusSession(input: {
  mode: FocusMode;
  durationMinutes: number;
  courseId?: string | null;
  label?: string | null;
}): Promise<FocusActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const mode = VALID_MODES.has(input.mode) ? input.mode : "focus";
  const durationMinutes = Math.min(
    240,
    Math.max(1, Math.round(input.durationMinutes))
  );
  const courseId = input.courseId?.trim() || null;
  const label = input.label?.trim() || null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to log a focus session." };
  }

  const { error } = await supabase.from("focus_sessions").insert({
    user_id: user.id,
    course_id: courseId,
    label,
    duration_minutes: durationMinutes,
    mode,
    completed_at: new Date().toISOString(),
  });

  if (error) {
    return { error: error.message };
  }

  revalidateFocusViews();
  return { success: true };
}

export async function deleteFocusSession(
  sessionId: string
): Promise<FocusActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to delete a session." };
  }

  const { error } = await supabase
    .from("focus_sessions")
    .delete()
    .eq("id", sessionId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateFocusViews();
  return { success: true };
}
