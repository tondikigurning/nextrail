import { z } from "zod";
import { taskSchema } from "./task.schema";
import { taskIdSchema } from "./task-id.schema";
export const updateTaskSchema = taskSchema.extend(taskIdSchema.shape);
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
