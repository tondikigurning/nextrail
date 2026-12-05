import { z } from "zod";
import { taskIdSchema } from "./task-id.schema";
export const toggleTaskSchema = taskIdSchema.extend({ completed: z.boolean() });
export type ToggleTaskInput = z.infer<typeof toggleTaskSchema>;
