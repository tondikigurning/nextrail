import { Suspense } from "react";
import { {{singularPascal}}List } from "@/modules/{{pluralKebab}}/server";

// Validation cannot complete when the protected layout redirects a prefetch.
export const instant = false;

export default function {{pluralPascal}}Page() {
  return (
    <Suspense fallback={<p>Loading {{pluralLabel}}…</p>}>
      <{{singularPascal}}List />
    </Suspense>
  );
}
