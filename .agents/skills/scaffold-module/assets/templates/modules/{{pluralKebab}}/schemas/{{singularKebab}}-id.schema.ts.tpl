import { z } from "zod";

export const {{singularCamel}}IdSchema = z.object({ id: z.uuid() });
