import { Suspense } from "react";
import { TaskList } from "@/modules/tasks/server";

// Validation cannot complete when the protected layout redirects a prefetch.
export const instant = false;

export default function TasksPage() {
  return (
    <Suspense fallback={<p>Loading tasks…</p>}>
      <TaskList />
    </Suspense>
  );
}
