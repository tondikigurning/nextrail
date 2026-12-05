// @gen-module-todo: review the fields shown in the list.
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/modules/auth/server";
import { buttonVariants } from "@/components/ui/button";
import { {{singularCamel}}Service } from "../services/{{singularKebab}}.service";

export async function {{singularPascal}}List() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");
  const result = await {{singularCamel}}Service.list(session.user.id);
  if (!result.ok) throw new Error("Unable to load {{pluralLabel}}");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{{pluralTitle}}</h1>
        <Link className={buttonVariants()} href="/dashboard/{{pluralKebab}}/new">
          New {{singularLabel}}
        </Link>
      </div>
      <div className="bg-card rounded-xl border">
        {result.data.length === 0 ? (
          <p className="text-muted-foreground p-8 text-sm">No {{pluralLabel}} yet.</p>
        ) : (
          <ul className="divide-y">
            {result.data.map(({ id, title }) => (
              <li key={id} className="p-4">
                <Link
                  href={`/dashboard/{{pluralKebab}}/${id}`}
                  className="text-sm font-medium hover:underline"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
