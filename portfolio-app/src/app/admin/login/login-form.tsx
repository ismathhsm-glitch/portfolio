"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Enter your username."),
  password: z.string().min(1, "Enter your password."),
});

type LoginValues = z.infer<typeof loginSchema>;

type LoginFormProps = {
  configurationRequired: boolean;
};

export default function LoginForm({ configurationRequired }: LoginFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState(
    configurationRequired ? "Add the Supabase settings to .env.local to enable sign-in." : "",
  );
  const [messageTone, setMessageTone] = useState<"error" | "info">("info");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit(async ({ username, password }) => {
    setMessage("");

    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase();
    if (!adminEmail) {
      setMessageTone("info");
      setMessage("Add NEXT_PUBLIC_ADMIN_EMAIL to .env.local before signing in.");
      return;
    }

    const normalizedUsername = username.trim().toLowerCase();
    const usernameAliases = [adminEmail, adminEmail.split("@")[0]];
    if (!usernameAliases.includes(normalizedUsername)) {
      setMessageTone("error");
      setMessage("The username or password is incorrect.");
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password,
      });

      if (error) {
        setMessageTone("error");
        setMessage("The username or password is incorrect.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setMessageTone("info");
      setMessage("Sign-in is unavailable. Check the Supabase settings and try again.");
      setError("root.server", { message: "Supabase is not configured." });
    }
  });

  return (
    <form className="login-form" onSubmit={onSubmit} noValidate>
      <div className="login-field">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Enter username"
          aria-invalid={Boolean(errors.username)}
          aria-describedby={errors.username ? "username-error" : undefined}
          {...register("username")}
        />
        {errors.username && (
          <p className="login-message" data-tone="error" id="username-error">
            {errors.username.message}
          </p>
        )}
      </div>

      <div className="login-field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
        {errors.password && (
          <p className="login-message" data-tone="error" id="password-error">
            {errors.password.message}
          </p>
        )}
      </div>

      <button className="login-submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>

      {message && (
        <p className="login-message" data-tone={messageTone} role="status" aria-live="polite">
          {message}
        </p>
      )}
    </form>
  );
}