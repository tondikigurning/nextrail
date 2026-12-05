"use server";
import { revalidatePath } from "next/cache";
import { authedAction } from "@/lib/safe-action";
import { updateTaskSchema } from "../schemas/update-task.schema";
import { taskService } from "../services/task.service";
export const updateTaskAction = authedAction
  .inputSchema(updateTaskSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await taskService.update(ctx.user.id, parsedInput);
    if (result.ok) {
      revalidatePath("/dashboard/tasks");
      revalidatePath(`/dashboard/tasks/${parsedInput.id}`);
    }
    return result;
  });
