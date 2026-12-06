"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Folder, Menu, Moon, Sun, ListTodo } from "lucide-react";
import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useHydrated } from "@/components/shared/use-hydrated";
import { cn } from "@/lib/utils/cn.util";
import { dashboardNav } from "./dashboard-nav";
import { useSidebarStore } from "./sidebar.store";
interface DashboardShellProps {
  children: ReactNode;
  userName: string;
  signOut: ReactNode;
}
export function DashboardShell({
  children,
  userName,
  signOut,
}: DashboardShellProps) {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const pathname = usePathname();
  const open = useSidebarStore((state) => state.open);
  const setOpen = useSidebarStore((state) => state.setOpen);
  const nav = (
    <nav className="space-y-1 p-4">
      {dashboardNav.map(({ href, label }) => {
        const Icon = href === "/dashboard/tasks" ? ListTodo : Folder;
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "hover:bg-sidebar-accent flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
              active && "bg-sidebar-accent",
            )}
          >
            <Icon className="size-4" aria-hidden="true" /> {label}
          </Link>
        );
      })}
    </nav>
  );
  return (
    <div className="bg-background min-h-screen md:flex">
      <aside className="bg-sidebar hidden w-60 shrink-0 border-r md:block">
        <Link href="/" className="block border-b px-6 py-5 font-semibold">
          nextrail
        </Link>
        {nav}
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="bg-sidebar">
          <SheetTitle className="p-4">nextrail</SheetTitle>
          {nav}
        </SheetContent>
      </Sheet>
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between gap-3 border-b px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              disabled={!hydrated}
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </Button>
            <span className="text-muted-foreground text-sm">Workspace</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm sm:block">{userName}</span>
            <Button
              variant="ghost"
              size="icon"
              disabled={!hydrated}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              <Sun className="dark:hidden" />
              <Moon className="hidden dark:block" />
            </Button>
            {signOut}
          </div>
        </header>
        <main className="mx-auto max-w-5xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
