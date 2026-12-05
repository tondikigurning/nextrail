"use server";
import { revalidatePath } from "next/cache";
import { authedAction } from "@/lib/safe-action";
import { toggleTaskSchema } from "../schemas/toggle-task.schema";
import { taskService } from "../services/task.service";
export const toggleTaskAction = authedAction
  .inputSchema(toggleTaskSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await taskService.toggle(ctx.user.id, parsedInput);
    if (result.ok) {
      revalidatePath("/dashboard/tasks");
      revalidatePath(`/dashboard/tasks/${parsedInput.id}`);
    }
    return result;
  });
