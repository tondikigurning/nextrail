"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHydrated } from "@/components/shared/use-hydrated";
import { authClient } from "../client";
import { signInSchema } from "../schemas/sign-in.schema";
import { signUpSchema, type SignUpInput } from "../schemas/sign-up.schema";

interface AuthFormProps {
  mode: "sign-in" | "sign-up";
  providers: { google: boolean; github: boolean };
}
export function AuthForm({ mode, providers }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const hydrated = useHydrated();
  const signingUp = mode === "sign-up";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(
      signingUp ? signUpSchema : signInSchema.extend({ name: z.string() }),
    ),
    defaultValues: { name: "", email: "", password: "" },
  });
  async function submit(values: SignUpInput) {
    setError("");
    try {
      const response = signingUp
        ? await authClient.signUp.email(values)
        : await authClient.signIn.email({
            email: values.email,
            password: values.password,
          });
      if (response.error) {
        setError(response.error.message ?? "Unable to sign in");
        return;
      }
      router.push("/dashboard/tasks");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    }
  }
  async function social(provider: "google" | "github") {
    setError("");
    try {
      const response = await authClient.signIn.social({
        provider,
        callbackURL: "/dashboard/tasks",
      });
      if (response.error)
        setError(response.error.message ?? "Unable to sign in");
    } catch {
      setError("Unable to connect. Please try again.");
    }
  }
  return (
    <div className="w-full max-w-sm space-y-6">
      <div>
        <Link href="/" className="text-sm font-semibold">
          nextrail
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          {signingUp ? "Create an account" : "Welcome back"}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          {signingUp
            ? "Start building with nextrail."
            : "Sign in to your workspace."}
        </p>
      </div>
      <form
        method="post"
        data-hydrated={hydrated}
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit(submit)(event);
        }}
        className="space-y-4"
      >
        {signingUp && (
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              autoComplete="name"
              {...register("name")}
              aria-invalid={!!errors.name}
            />
            <p className="text-destructive text-sm">{errors.name?.message}</p>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            {...register("email")}
            aria-invalid={!!errors.email}
          />
          <p className="text-destructive text-sm">{errors.email?.message}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete={signingUp ? "new-password" : "current-password"}
            {...register("password")}
            aria-invalid={!!errors.password}
          />
          <p className="text-destructive text-sm">{errors.password?.message}</p>
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <Button
          type="submit"
          className="w-full"
          disabled={!hydrated || isSubmitting}
        >
          {signingUp ? "Create account" : "Sign in"}
        </Button>
      </form>
      {(providers.google || providers.github) && (
        <div className="space-y-2">
          <p className="text-muted-foreground text-center text-xs">
            Or continue with
          </p>
          {providers.google && (
            <Button
              variant="outline"
              className="w-full"
              disabled={!hydrated}
              onClick={() => social("google")}
            >
              Google
            </Button>
          )}
          {providers.github && (
            <Button
              variant="outline"
              className="w-full"
              disabled={!hydrated}
              onClick={() => social("github")}
            >
              GitHub
            </Button>
          )}
        </div>
      )}
      <p className="text-muted-foreground text-sm">
        {signingUp ? "Already have an account?" : "New here?"}{" "}
        <Link
          className="text-foreground underline underline-offset-4"
          href={signingUp ? "/sign-in" : "/sign-up"}
        >
          {signingUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
