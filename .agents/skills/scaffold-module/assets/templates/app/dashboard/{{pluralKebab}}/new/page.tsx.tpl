import Link from "next/link";
import { {{singularPascal}}Form } from "@/modules/{{pluralKebab}}/server";

export default function New{{singularPascal}}Page() {
  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/{{pluralKebab}}"
        className="text-muted-foreground text-sm hover:underline"
      >
        ← All {{pluralLabel}}
      </Link>
      <h1 className="text-3xl font-semibold">New {{singularLabel}}</h1>
      <{{singularPascal}}Form />
    </div>
  );
}
