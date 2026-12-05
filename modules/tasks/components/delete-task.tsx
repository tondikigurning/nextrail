"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/components/shared/use-hydrated";
import { deleteTaskAction } from "../actions/delete-task.action";
interface DeleteTaskProps {
  id: string;
}
export function DeleteTask({ id }: DeleteTaskProps) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const hydrated = useHydrated();
  const router = useRouter();
  const queryClient = useQueryClient();
  async function remove() {
    if (!window.confirm("Delete this task?")) return;
    setPending(true);
    setError("");
    try {
      const result = await deleteTaskAction({ id });
      if (!result?.data?.ok) {
        setError("Unable to delete this task.");
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      router.push("/dashboard/tasks");
      router.refresh();
    } catch {
      setError("Unable to delete this task.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div>
      <Button
        variant="destructive"
        disabled={!hydrated || pending}
        onClick={remove}
      >
        Delete
      </Button>
      {error && (
        <p role="alert" className="text-destructive mt-2 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
