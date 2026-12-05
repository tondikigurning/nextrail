import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/modules/auth/server";
import { buttonVariants } from "@/components/ui/button";
import { taskService } from "../services/task.service";
import { TaskToggleList } from "./task-toggle-list";
export async function TaskList() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");
  const result = await taskService.list(session.user.id);
  if (!result.ok) throw new Error("Unable to load tasks");
  const initialTasks = result.data.map(({ id, title, completed }) => ({
    id,
    title,
    completed,
  }));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-sm">Your workspace</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Keep track of what matters next.
          </p>
        </div>
        <Link className={buttonVariants()} href="/dashboard/tasks/new">
          New task
        </Link>
      </div>
      <TaskToggleList userId={session.user.id} initialTasks={initialTasks} />
    </div>
  );
}
