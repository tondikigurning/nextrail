"use server";

import { revalidatePath } from "next/cache";
import { authedAction } from "@/lib/safe-action";
import { {{singularCamel}}Schema } from "../schemas/{{singularKebab}}.schema";
import { {{singularCamel}}Service } from "../services/{{singularKebab}}.service";

export const create{{singularPascal}}Action = authedAction
  .inputSchema({{singularCamel}}Schema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await {{singularCamel}}Service.create(ctx.user.id, parsedInput);
    if (result.ok) revalidatePath("/dashboard/{{pluralKebab}}");
    return result;
  });
