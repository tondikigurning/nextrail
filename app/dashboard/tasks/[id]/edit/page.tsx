import { Suspense } from "react";
import { TaskDetail } from "@/modules/tasks/server";
interface PageProps {
  params: Promise<{ id: string }>;
}
async function Edit({ params }: PageProps) {
  const { id } = await params;
  return <TaskDetail id={id} edit />;
}
export default function EditTaskPage(props: PageProps) {
  return (
    <Suspense fallback={<p>Loading task…</p>}>
      <Edit {...props} />
    </Suspense>
  );
}
