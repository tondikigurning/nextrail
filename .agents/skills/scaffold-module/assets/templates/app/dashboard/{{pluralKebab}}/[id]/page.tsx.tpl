import { Suspense } from "react";
import { {{singularPascal}}Detail } from "@/modules/{{pluralKebab}}/server";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function Detail({ params }: PageProps) {
  const { id } = await params;
  return <{{singularPascal}}Detail id={id} />;
}

export default function {{singularPascal}}Page(props: PageProps) {
  return (
    <Suspense fallback={<p>Loading {{singularLabel}}…</p>}>
      <Detail {...props} />
    </Suspense>
  );
}
