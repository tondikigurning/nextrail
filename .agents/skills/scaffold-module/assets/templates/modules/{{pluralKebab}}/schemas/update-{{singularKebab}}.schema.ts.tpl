import type { z } from "zod";
import { {{singularCamel}}IdSchema } from "./{{singularKebab}}-id.schema";
import { {{singularCamel}}Schema } from "./{{singularKebab}}.schema";

export const update{{singularPascal}}Schema = {{singularCamel}}Schema.extend(
  {{singularCamel}}IdSchema.shape,
);
export type Update{{singularPascal}}Input = z.infer<typeof update{{singularPascal}}Schema>;
