import { Suspense } from "react";
import { TaskList } from "@/modules/tasks/server";
export default function TasksPage() {
  return (
    <Suspense fallback={<p>Loading tasks…</p>}>
      <TaskList />
    </Suspense>
  );
}
