"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/components/shared/use-hydrated";
import { delete{{singularPascal}}Action } from "../actions/delete-{{singularKebab}}.action";

interface Delete{{singularPascal}}Props {
  id: string;
}

export function Delete{{singularPascal}}({ id }: Delete{{singularPascal}}Props) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const hydrated = useHydrated();
  const router = useRouter();

  async function remove() {
    if (!window.confirm("Delete this {{singularLabel}}?")) return;
    setPending(true);
    setError("");
    try {
      const result = await delete{{singularPascal}}Action({ id });
      if (!result?.data?.ok) {
        setError("Unable to delete this {{singularLabel}}.");
        return;
      }
      router.push("/dashboard/{{pluralKebab}}");
      router.refresh();
    } catch {
      setError("Unable to delete this {{singularLabel}}.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <Button variant="destructive" disabled={!hydrated || pending} onClick={remove}>
        Delete
      </Button>
      {error && <p role="alert" className="text-destructive mt-2 text-sm">{error}</p>}
    </div>
  );
}
