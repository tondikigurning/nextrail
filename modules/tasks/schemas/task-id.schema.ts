import { z } from "zod";
export const taskIdSchema = z.object({ id: z.uuid() });
