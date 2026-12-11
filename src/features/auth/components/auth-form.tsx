"use client";

import { useActionState, useState, type FocusEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import {
  signIn,
  signUp,
  type AuthActionState,
} from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthFormProps {
  mode: "login" | "signup";
  supabaseConfigured: boolean;
  nextPath?: string;
  callbackError?: boolean;
}

const initialState: AuthActionState = {};

export function AuthForm({
  mode,
  supabaseConfigured,
  nextPath,
  callbackError,
}: AuthFormProps) {
  const isSignUp = mode === "signup";
  const action = isSignUp ? signUp : signIn;
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>(
    {}
  );

  const syncFieldValidity = (
    input: HTMLInputElement,
    fieldKey: string,
    onlyIfAlreadyInvalid = false
  ) => {
    const isInvalid = !input.validity.valid;
    setInvalidFields((prev) => {
      if (onlyIfAlreadyInvalid && !prev[fieldKey]) {
        return prev;
      }
      if (prev[fieldKey] === isInvalid) return prev;
      return { ...prev, [fieldKey]: isInvalid };
    });
  };

  const handleBlur =
    (fieldKey: string) => (event: FocusEvent<HTMLInputElement>) => {
      if (event.currentTarget.value.length > 0) {
        syncFieldValidity(event.currentTarget, fieldKey);
      }
    };

  const handleInput =
    (fieldKey: string) => (event: FormEvent<HTMLInputElement>) => {
      syncFieldValidity(event.currentTarget, fieldKey, true);
    };

  const handleInvalid =
    (fieldKey: string) => (event: FormEvent<HTMLInputElement>) => {
      syncFieldValidity(event.currentTarget, fieldKey);
    };

  const emailInvalid = Boolean(invalidFields.email);
  const passwordInvalid = Boolean(invalidFields.password);
  const nameInvalid = Boolean(invalidFields.fullName);

  return (
    <Card className="w-full max-w-md border-border/80 bg-card shadow-xs">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-xl font-semibold tracking-tight">
          {isSignUp ? "Create your StudentHub account" : "Sign in to StudentHub"}
        </CardTitle>
        <CardDescription className="text-sm">
          {isSignUp
            ? "Start organizing your courses, tasks, and focus sessions."
            : "Enter your credentials to open your workspace."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!supabaseConfigured && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/60 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0 text-foreground"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium text-foreground">
                Supabase credentials needed
              </p>
              <p className="mt-0.5">
                Add{" "}
                <code className="font-mono text-foreground">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="font-mono text-foreground">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{" "}
                to <code className="font-mono text-foreground">.env.local</code>{" "}
                to enable live sign-in and sign-up.
              </p>
            </div>
          </div>
        )}

        {callbackError && !state.error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              We could not verify your sign-in link. Please try signing in again.
            </span>
          </div>
        )}

        {state.error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{state.error}</span>
          </div>
        )}

        {state.message && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{state.message}</span>
          </div>
        )}

        <form action={formAction} className="space-y-4">
          {nextPath && <input type="hidden" name="next" value={nextPath} />}

          {isSignUp && (
            <div className="space-y-1.5">
              <Label htmlFor="full-name">Full name</Label>
              <Input
                id="full-name"
                name="full-name"
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                required
                placeholder="Alex Chen"
                aria-invalid={nameInvalid}
                aria-describedby={nameInvalid ? "full-name-error" : undefined}
                onBlur={handleBlur("fullName")}
                onInput={handleInput("fullName")}
                onInvalid={handleInvalid("fullName")}
                className="auth-field"
              />
              {nameInvalid && (
                <p
                  id="full-name-error"
                  className="flex items-center gap-1.5 text-xs text-destructive"
                >
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Error: Please enter your name.</span>
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <p id="email-hint" className="text-xs text-muted-foreground">
              Format: you@university.edu
            </p>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              placeholder="you@university.edu"
              aria-invalid={emailInvalid}
              aria-describedby={
                emailInvalid ? "email-hint email-error" : "email-hint"
              }
              onBlur={handleBlur("email")}
              onInput={handleInput("email")}
              onInvalid={handleInvalid("email")}
              className="auth-field"
            />
            {emailInvalid && (
              <p
                id="email-error"
                className="flex items-center gap-1.5 text-xs text-destructive"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Error: Enter an email address in the format you@university.edu.
                </span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="password">Password</Label>
              {!isSignUp && (
                <Link
                  href="/forgot-password"
                  className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            {isSignUp && (
              <p id="password-hint" className="text-xs text-muted-foreground">
                Use at least 8 characters.
              </p>
            )}
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                enterKeyHint="done"
                required
                minLength={isSignUp ? 8 : undefined}
                placeholder={isSignUp ? "Create a password" : "Enter your password"}
                aria-invalid={passwordInvalid}
                aria-describedby={
                  [
                    isSignUp ? "password-hint" : null,
                    passwordInvalid ? "password-error" : null,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                onBlur={handleBlur("password")}
                onInput={handleInput("password")}
                onInvalid={handleInvalid("password")}
                className="auth-field pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="size-3.5" aria-hidden="true" />
                )}
              </Button>
            </div>
            {passwordInvalid && (
              <p
                id="password-error"
                className="flex items-center gap-1.5 text-xs text-destructive"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isSignUp
                    ? "Error: Password must be at least 8 characters long."
                    : "Error: Please enter your password."}
                </span>
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="w-full"
            size="lg"
          >
            {isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            {isSignUp ? "Create account" : "Sign in"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border/60 pt-4 text-xs text-muted-foreground">
        {isSignUp ? (
          <p>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        ) : (
          <p>
            New to StudentHub?{" "}
            <Link
              href="/signup"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Create account
            </Link>
          </p>
        )}
      </CardFooter>
    </Card>
  );
}
