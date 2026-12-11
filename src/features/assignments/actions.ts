"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { AssignmentPriority, AssignmentStatus } from "@/types";

export interface AssignmentActionState {
  error?: string;
  success?: boolean;
}

const VALID_STATUSES = new Set<AssignmentStatus>([
  "todo",
  "in_progress",
  "done",
]);
const VALID_PRIORITIES = new Set<AssignmentPriority>([
  "low",
  "medium",
  "high",
]);

function parseStatus(raw: FormDataEntryValue | null): AssignmentStatus {
  const value = String(raw ?? "todo") as AssignmentStatus;
  return VALID_STATUSES.has(value) ? value : "todo";
}

function parsePriority(raw: FormDataEntryValue | null): AssignmentPriority {
  const value = String(raw ?? "medium") as AssignmentPriority;
  return VALID_PRIORITIES.has(value) ? value : "medium";
}

function parseDueAt(raw: FormDataEntryValue | null): string | null {
  const str = String(raw ?? "").trim();
  if (!str) return null;
  const date = new Date(str);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function revalidateAssignmentViews() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/courses");
  revalidatePath("/dashboard/assignments");
}

export async function createAssignment(
  _prevState: AssignmentActionState,
  formData: FormData
): Promise<AssignmentActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const courseId = String(formData.get("course_id") ?? "").trim() || null;
  const status = parseStatus(formData.get("status"));
  const priority = parsePriority(formData.get("priority"));
  const dueAt = parseDueAt(formData.get("due_at"));

  if (!title) {
    return { error: "Assignment title is required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to create an assignment." };
  }

  const { error } = await supabase.from("assignments").insert({
    user_id: user.id,
    course_id: courseId,
    title,
    description,
    status,
    priority,
    due_at: dueAt,
    completed_at: status === "done" ? new Date().toISOString() : null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidateAssignmentViews();
  return { success: true };
}

export async function updateAssignment(
  _prevState: AssignmentActionState,
  formData: FormData
): Promise<AssignmentActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const courseId = String(formData.get("course_id") ?? "").trim() || null;
  const status = parseStatus(formData.get("status"));
  const priority = parsePriority(formData.get("priority"));
  const dueAt = parseDueAt(formData.get("due_at"));

  if (!id || !title) {
    return { error: "Assignment title is required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to edit an assignment." };
  }

  const { error } = await supabase
    .from("assignments")
    .update({
      course_id: courseId,
      title,
      description,
      status,
      priority,
      due_at: dueAt,
      completed_at: status === "done" ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateAssignmentViews();
  return { success: true };
}

export async function updateAssignmentStatus(
  assignmentId: string,
  nextStatus: AssignmentStatus
): Promise<AssignmentActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  if (!VALID_STATUSES.has(nextStatus)) {
    return { error: "Invalid assignment status." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to update an assignment." };
  }

  const { error } = await supabase
    .from("assignments")
    .update({
      status: nextStatus,
      completed_at: nextStatus === "done" ? new Date().toISOString() : null,
    })
    .eq("id", assignmentId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateAssignmentViews();
  return { success: true };
}

export async function deleteAssignment(
  assignmentId: string
): Promise<AssignmentActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to delete an assignment." };
  }

  const { error } = await supabase
    .from("assignments")
    .delete()
    .eq("id", assignmentId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateAssignmentViews();
  return { success: true };
}
