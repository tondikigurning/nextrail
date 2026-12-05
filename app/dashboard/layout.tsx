import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SignOut } from "@/modules/auth";
import { getSession } from "@/modules/auth/server";
interface DashboardLayoutProps {
  children: ReactNode;
}
async function ProtectedShell({ children }: DashboardLayoutProps) {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");
  return (
    <DashboardShell userName={session.user.name} signOut={<SignOut />}>
      {children}
    </DashboardShell>
  );
}
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Suspense fallback={<main className="p-8">Loading workspace…</main>}>
      <ProtectedShell>{children}</ProtectedShell>
    </Suspense>
  );
}
