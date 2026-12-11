"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { COURSE_COLORS } from "@/features/courses/constants";

export interface CourseActionState {
  error?: string;
  success?: boolean;
}

const VALID_COLORS = new Set<string>(COURSE_COLORS.map((c) => c.value));

function parseCredits(raw: FormDataEntryValue | null): number | null {
  const str = String(raw ?? "").trim();
  if (!str) return null;
  const parsed = Number(str);
  if (Number.isNaN(parsed) || parsed < 0 || parsed > 20) return null;
  return Math.round(parsed * 10) / 10;
}

function revalidateCourseViews() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/courses");
  revalidatePath("/dashboard/assignments");
}

export async function createCourse(
  _prevState: CourseActionState,
  formData: FormData
): Promise<CourseActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const code = String(formData.get("code") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const instructor = String(formData.get("instructor") ?? "").trim() || null;
  const term = String(formData.get("term") ?? "").trim() || null;
  const rawColor = String(formData.get("color") ?? "indigo").trim();
  const color = VALID_COLORS.has(rawColor) ? rawColor : "indigo";
  const credits = parseCredits(formData.get("credits"));

  if (!code || !title) {
    return { error: "Course code and title are required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to add a course." };
  }

  const { error } = await supabase.from("courses").insert({
    user_id: user.id,
    code,
    title,
    instructor,
    term,
    color,
    credits,
  });

  if (error) {
    return { error: error.message };
  }

  revalidateCourseViews();
  return { success: true };
}

export async function updateCourse(
  _prevState: CourseActionState,
  formData: FormData
): Promise<CourseActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const instructor = String(formData.get("instructor") ?? "").trim() || null;
  const term = String(formData.get("term") ?? "").trim() || null;
  const rawColor = String(formData.get("color") ?? "indigo").trim();
  const color = VALID_COLORS.has(rawColor) ? rawColor : "indigo";
  const credits = parseCredits(formData.get("credits"));

  if (!id || !code || !title) {
    return { error: "Course code and title are required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to edit a course." };
  }

  const { error } = await supabase
    .from("courses")
    .update({
      code,
      title,
      instructor,
      term,
      color,
      credits,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateCourseViews();
  return { success: true };
}

export async function deleteCourse(courseId: string): Promise<CourseActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to delete a course." };
  }

  const { error } = await supabase
    .from("courses")
    .delete()
    .eq("id", courseId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateCourseViews();
  return { success: true };
}
