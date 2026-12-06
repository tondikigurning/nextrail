import { z } from "zod";

export const {{singularCamel}}Schema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  description: z.string().trim().max(2000),
});
export type {{singularPascal}}Input = z.infer<typeof {{singularCamel}}Schema>;
