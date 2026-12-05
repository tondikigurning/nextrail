import { Suspense } from "react";
import { TaskDetail } from "@/modules/tasks/server";
interface PageProps {
  params: Promise<{ id: string }>;
}
async function Detail({ params }: PageProps) {
  const { id } = await params;
  return <TaskDetail id={id} />;
}
export default function TaskPage(props: PageProps) {
  return (
    <Suspense fallback={<p>Loading task…</p>}>
      <Detail {...props} />
    </Suspense>
  );
}
