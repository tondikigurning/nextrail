"use server";

import { revalidatePath } from "next/cache";
import { authedAction } from "@/lib/safe-action";
import { {{singularCamel}}IdSchema } from "../schemas/{{singularKebab}}-id.schema";
import { {{singularCamel}}Service } from "../services/{{singularKebab}}.service";

export const delete{{singularPascal}}Action = authedAction
  .inputSchema({{singularCamel}}IdSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await {{singularCamel}}Service.delete(ctx.user.id, parsedInput.id);
    if (result.ok) {
      revalidatePath("/dashboard/{{pluralKebab}}");
      revalidatePath(`/dashboard/{{pluralKebab}}/${parsedInput.id}`);
      revalidatePath(`/dashboard/{{pluralKebab}}/${parsedInput.id}/edit`);
    }
    return result;
  });
