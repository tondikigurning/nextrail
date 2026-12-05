"use server";
import { revalidatePath } from "next/cache";
import { authedAction } from "@/lib/safe-action";
import { taskSchema } from "../schemas/task.schema";
import { taskService } from "../services/task.service";
export const createTaskAction = authedAction
  .inputSchema(taskSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await taskService.create(ctx.user.id, parsedInput);
    if (result.ok) revalidatePath("/dashboard/tasks");
    return result;
  });
