"use server";
import { revalidatePath } from "next/cache";
import { authedAction } from "@/lib/safe-action";
import { taskIdSchema } from "../schemas/task-id.schema";
import { taskService } from "../services/task.service";
export const deleteTaskAction = authedAction
  .inputSchema(taskIdSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await taskService.delete(ctx.user.id, parsedInput.id);
    if (result.ok) revalidatePath("/dashboard/tasks");
    return result;
  });
