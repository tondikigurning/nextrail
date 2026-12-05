"use server";

import { revalidatePath } from "next/cache";
import { authedAction } from "@/lib/safe-action";
import { update{{singularPascal}}Schema } from "../schemas/update-{{singularKebab}}.schema";
import { {{singularCamel}}Service } from "../services/{{singularKebab}}.service";

export const update{{singularPascal}}Action = authedAction
  .inputSchema(update{{singularPascal}}Schema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await {{singularCamel}}Service.update(ctx.user.id, parsedInput);
    if (result.ok) {
      revalidatePath("/dashboard/{{pluralKebab}}");
      revalidatePath(`/dashboard/{{pluralKebab}}/${parsedInput.id}`);
      revalidatePath(`/dashboard/{{pluralKebab}}/${parsedInput.id}/edit`);
    }
    return result;
  });
