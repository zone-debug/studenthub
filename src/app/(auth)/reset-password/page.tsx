import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Set a new password for your StudentHub account.",
};

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-6 py-12">
        <ResetPasswordForm />
      </main>
    </div>
  );
}
