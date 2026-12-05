import { z } from "zod";
import { taskSchema } from "./task.schema";
export const updateTaskSchema = taskSchema.extend({ id: z.uuid() });
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
