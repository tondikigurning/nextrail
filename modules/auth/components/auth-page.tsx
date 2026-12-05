import { connection } from "next/server";
import { getServerEnv } from "@/lib/env";
import { AuthForm } from "./auth-form";
interface AuthPageProps {
  mode: "sign-in" | "sign-up";
}
export async function AuthPage({ mode }: AuthPageProps) {
  await connection();
  const env = getServerEnv();
  const providers = {
    google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
  };
  return <AuthForm mode={mode} providers={providers} />;
}
