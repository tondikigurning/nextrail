import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/modules/auth/server";
import { buttonVariants } from "@/components/ui/button";
import { taskIdSchema } from "../schemas/task-id.schema";
import { taskService } from "../services/task.service";
import { DeleteTask } from "./delete-task";
import { TaskForm } from "./task-form";
interface TaskDetailProps {
  id: string;
  edit?: boolean;
}
export async function TaskDetail({ id, edit = false }: TaskDetailProps) {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");
  if (!taskIdSchema.safeParse({ id }).success) notFound();
  const result = await taskService.get(session.user.id, id);
  if (!result.ok) notFound();
  const task = result.data;
  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/tasks"
        className="text-muted-foreground text-sm hover:underline"
      >
        ← All tasks
      </Link>
      {edit ? (
        <>
          <h1 className="text-3xl font-semibold">Edit task</h1>
          <TaskForm task={task} />
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-muted-foreground text-sm">
                {task.completed ? "Completed" : "Open"}
              </p>
              <h1 className="mt-1 text-3xl font-semibold">{task.title}</h1>
            </div>
            <div className="flex gap-2">
              <Link
                className={buttonVariants({ variant: "outline" })}
                href={`/dashboard/tasks/${task.id}/edit`}
              >
                Edit
              </Link>
              <DeleteTask id={task.id} />
            </div>
          </div>
          <p className="text-muted-foreground text-sm leading-7 whitespace-pre-wrap">
            {task.description || "No description."}
          </p>
        </>
      )}
    </div>
  );
}
