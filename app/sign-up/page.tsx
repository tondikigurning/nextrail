import { Suspense } from "react";
import { AuthPage } from "@/modules/auth/server";
export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Suspense fallback={<p>Loading sign up…</p>}>
        <AuthPage mode="sign-up" />
      </Suspense>
    </main>
  );
}
