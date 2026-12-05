import Link from "next/link";
import { TaskForm } from "@/modules/tasks/server";
export default function NewTaskPage() {
  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/tasks"
        className="text-muted-foreground text-sm hover:underline"
      >
        ← All tasks
      </Link>
      <h1 className="text-3xl font-semibold">New task</h1>
      <TaskForm />
    </div>
  );
}
