// @gen-module-todo: customize field validation.
import { z } from "zod";
import { httpUrlSchema } from "@/lib/utils/http-url.util";

export const {{singularCamel}}Schema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  scaffoldDescription: z.string().trim().max(2000),
  scaffoldUrl: z.literal("").or(httpUrlSchema),
});
export type {{singularPascal}}Input = z.infer<typeof {{singularCamel}}Schema>;
