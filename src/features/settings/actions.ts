"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export interface ProfileActionState {
  error?: string;
  message?: string;
}

export async function updateProfile(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured." };
  }

  const fullName = String(formData.get("full_name") ?? "").trim() || null;
  const institution = String(formData.get("institution") ?? "").trim() || null;
  const major = String(formData.get("major") ?? "").trim() || null;
  const timezone = String(formData.get("timezone") ?? "UTC").trim() || "UTC";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to update your profile." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      institution,
      major,
      timezone,
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/settings");
  return { message: "Profile updated." };
}
