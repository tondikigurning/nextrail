import { Suspense } from "react";
import { {{singularPascal}}Detail } from "@/modules/{{pluralKebab}}/server";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function Edit({ params }: PageProps) {
  const { id } = await params;
  return <{{singularPascal}}Detail id={id} edit />;
}

export default function Edit{{singularPascal}}Page(props: PageProps) {
  return (
    <Suspense fallback={<p>Loading {{singularLabel}}…</p>}>
      <Edit {...props} />
    </Suspense>
  );
}
