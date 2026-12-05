"use client";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";
import { useHydrated } from "@/components/shared/use-hydrated";
import { toggleTaskAction } from "../actions/toggle-task.action";
interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
}
interface TaskToggleListProps {
  initialTasks: TaskItem[];
  userId: string;
}
export function TaskToggleList({ initialTasks, userId }: TaskToggleListProps) {
  const hydrated = useHydrated();
  const client = useQueryClient();
  const queryKey = ["tasks", userId];
  const query = useQuery<TaskItem[]>({
    queryKey,
    initialData: initialTasks,
    queryFn: async () => {
      const response = await fetch("/api/tasks", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load tasks");
      return response.json();
    },
  });
  const toggle = useMutation({
    mutationFn: async (input: { id: string; completed: boolean }) => {
      const result = await toggleTaskAction(input);
      if (!result?.data?.ok) throw new Error("Unable to update task");
    },
    onMutate: async (input) => {
      await client.cancelQueries({ queryKey });
      const previous = client.getQueryData<TaskItem[]>(queryKey);
      client.setQueryData<TaskItem[]>(queryKey, (items) =>
        items?.map((item) =>
          item.id === input.id ? { ...item, completed: input.completed } : item,
        ),
      );
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) client.setQueryData(queryKey, context.previous);
    },
    onSettled: () => client.invalidateQueries({ queryKey }),
  });
  return (
    <div className="bg-card rounded-xl border">
      {query.data.length === 0 ? (
        <p className="text-muted-foreground p-8 text-sm">
          No tasks yet. Create one to get started.
        </p>
      ) : (
        <ul className="divide-y">
          {query.data.map((task) => (
            <li key={task.id} className="flex items-center gap-4 p-4">
              <Checkbox
                checked={task.completed}
                data-hydrated={hydrated}
                disabled={!hydrated || toggle.isPending}
                onCheckedChange={(completed) =>
                  toggle.mutate({ id: task.id, completed })
                }
                aria-label={`Mark ${task.title} ${task.completed ? "incomplete" : "complete"}`}
              />
              <Link
                href={`/dashboard/tasks/${task.id}`}
                className={`flex-1 text-sm font-medium hover:underline ${task.completed ? "text-muted-foreground line-through" : ""}`}
              >
                {task.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {(toggle.isError || query.isError) && (
        <p role="alert" className="text-destructive p-4 text-sm">
          Could not update or refresh tasks. Please try again.
        </p>
      )}
    </div>
  );
}
