import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Ensures the authenticated user has a row in `public.profiles`.
 * The `on_auth_user_created` database trigger normally creates this row
 * automatically; this helper acts as a safe, non-destructive fallback for
 * pre-existing auth users or delayed trigger runs.
 */
export async function ensureUserProfile(
  supabase: SupabaseClient<Database>,
  user: User
): Promise<void> {
  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim() || null
      : null;

  const avatarUrl =
    typeof user.user_metadata?.avatar_url === "string"
      ? user.user_metadata.avatar_url.trim() || null
      : null;

  await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email ?? null,
      full_name: fullName,
      avatar_url: avatarUrl,
    },
    {
      onConflict: "id",
      ignoreDuplicates: true,
    }
  );
}
