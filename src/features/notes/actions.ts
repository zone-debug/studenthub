"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export interface NoteActionState {
  error?: string;
  success?: boolean;
}

function revalidateNoteViews() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/notes");
}

export async function createNote(
  _prevState: NoteActionState,
  formData: FormData
): Promise<NoteActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "");
  const courseId = String(formData.get("course_id") ?? "").trim() || null;

  if (!title) {
    return { error: "Note title is required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to create a note." };
  }

  const { error } = await supabase.from("notes").insert({
    user_id: user.id,
    course_id: courseId,
    title,
    content,
  });

  if (error) {
    return { error: error.message };
  }

  revalidateNoteViews();
  return { success: true };
}

export async function updateNote(
  _prevState: NoteActionState,
  formData: FormData
): Promise<NoteActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "");
  const courseId = String(formData.get("course_id") ?? "").trim() || null;

  if (!id || !title) {
    return { error: "Note title is required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to edit a note." };
  }

  const { error } = await supabase
    .from("notes")
    .update({
      course_id: courseId,
      title,
      content,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateNoteViews();
  return { success: true };
}

export async function toggleNotePin(
  noteId: string,
  pinned: boolean
): Promise<NoteActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to update a note." };
  }

  const { error } = await supabase
    .from("notes")
    .update({ pinned })
    .eq("id", noteId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateNoteViews();
  return { success: true };
}

export async function deleteNote(noteId: string): Promise<NoteActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to delete a note." };
  }

  const { error } = await supabase
    .from("notes")
    .delete()
    .eq("id", noteId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidateNoteViews();
  return { success: true };
}
