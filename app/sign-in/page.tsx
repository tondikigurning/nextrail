import { Suspense } from "react";
import { AuthPage } from "@/modules/auth/server";
export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Suspense fallback={<p>Loading sign in…</p>}>
        <AuthPage mode="sign-in" />
      </Suspense>
    </main>
  );
}
