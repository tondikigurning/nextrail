"use client";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/components/shared/use-hydrated";
import { authClient } from "../client";
export function SignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useHydrated();
  return (
    <Button
      variant="ghost"
      disabled={!hydrated}
      onClick={async () => {
        const result = await authClient.signOut();
        if (result.error) return;
        queryClient.clear();
        router.push("/sign-in");
        router.refresh();
      }}
    >
      Sign out
    </Button>
  );
}
