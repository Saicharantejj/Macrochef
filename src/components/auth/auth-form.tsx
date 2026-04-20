"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

interface AuthFormValues {
  email: string;
  password: string;
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>();
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = handleSubmit(async (values) => {
    const client = getSupabaseBrowserClient();
    if (!client) {
      setMessage("Supabase env vars are missing. Add them in .env.local.");
      return;
    }

    try {
      if (mode === "signup") {
        const { error } = await client.auth.signUp(values);
        if (error) throw error;
        setMessage("Account created. Check your email to verify your account.");
        router.push("/onboarding");
      } else {
        const { error } = await client.auth.signInWithPassword(values);
        if (error) throw error;
        router.push("/dashboard");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    }
  });

  return (
    <Card className="mx-auto w-full max-w-md p-6">
      <h1 className="text-2xl font-bold text-gray-900">
        {mode === "signup" ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-1 text-sm text-gray-600">
        {mode === "signup"
          ? "Start your MacroChef execution system."
          : "Sign in to continue your meal plan."}
      </p>

      <form className="mt-5 space-y-4" onSubmit={onSubmit}>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
            Email
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email", { required: "Email is required" })}
          />
          {errors.email ? <p className="mt-1 text-xs text-error-600">{errors.email.message}</p> : null}
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
            Password
          </label>
          <Input
            id="password"
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            placeholder="••••••••"
            {...register("password", { required: "Password is required", minLength: 8 })}
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-error-600">Password must be at least 8 characters</p>
          ) : null}
        </div>
        <Button className="w-full" size="lg" type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Submitting..."
            : mode === "signup"
              ? "Create account"
              : "Login"}
        </Button>
      </form>

      {message ? <p className="mt-3 text-sm text-gray-700">{message}</p> : null}
    </Card>
  );
}
