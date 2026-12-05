// @gen-module-todo: customize the detail and edit fields.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/modules/auth/server";
import { ExternalLink } from "@/components/shared/external-link";
import { buttonVariants } from "@/components/ui/button";
import { {{singularCamel}}IdSchema } from "../schemas/{{singularKebab}}-id.schema";
import { {{singularCamel}}Service } from "../services/{{singularKebab}}.service";
import { Delete{{singularPascal}} } from "./delete-{{singularKebab}}";
import { {{singularPascal}}Form } from "./{{singularKebab}}-form";

interface {{singularPascal}}DetailProps {
  id: string;
  edit?: boolean;
}

export async function {{singularPascal}}Detail({ id, edit = false }: {{singularPascal}}DetailProps) {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");
  if (!{{singularCamel}}IdSchema.safeParse({ id }).success) notFound();

  const result = await {{singularCamel}}Service.get(session.user.id, id);
  if (!result.ok) notFound();
  const { title, scaffoldDescription, scaffoldUrl } = result.data;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/{{pluralKebab}}"
        className="text-muted-foreground text-sm hover:underline"
      >
        ← All {{pluralLabel}}
      </Link>
      {edit ? (
        <>
          <h1 className="text-3xl font-semibold">Edit {{singularLabel}}</h1>
          <{{singularPascal}}Form record={{ id, title, scaffoldDescription, scaffoldUrl }} />
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-3xl font-semibold">{title}</h1>
            <div className="flex gap-2">
              <Link
                className={buttonVariants({ variant: "outline" })}
                href={`/dashboard/{{pluralKebab}}/${id}/edit`}
              >
                Edit
              </Link>
              <Delete{{singularPascal}} id={id} />
            </div>
          </div>
          <p className="text-muted-foreground text-sm leading-7 whitespace-pre-wrap">
            {scaffoldDescription || "No description."}
          </p>
          {scaffoldUrl && (
            <ExternalLink href={scaffoldUrl} className="text-sm underline">
              {scaffoldUrl}
            </ExternalLink>
          )}
        </>
      )}
    </div>
  );
}
