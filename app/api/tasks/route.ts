import { getSession } from "@/modules/auth/server";
import { taskService } from "@/modules/tasks/server";
export async function GET() {
  const session = await getSession();
  if (!session?.user)
    return Response.json(
      { error: "Authentication required" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  const result = await taskService.list(session.user.id);
  if (!result.ok)
    return Response.json({ error: "Unable to load tasks" }, { status: 500 });
  return Response.json(
    result.data.map(({ id, title, completed }) => ({ id, title, completed })),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
