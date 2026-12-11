import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOut } from "@/features/auth/actions";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";

export async function HeaderAuthNav() {
  let isAuthenticated = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  if (isAuthenticated) {
    return (
      <>
        <Link
          href="/dashboard"
          className="inline-flex h-8 items-center rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Dashboard
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm">
            <LogOut className="size-3.5" aria-hidden="true" />
            Sign out
          </Button>
        </form>
      </>
    );
  }

  return (
    <>
      <Link
        href="/login"
        className="inline-flex h-8 items-center rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Get started
      </Link>
    </>
  );
}
