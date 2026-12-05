"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useHydrated } from "@/components/shared/use-hydrated";
import { createTaskAction } from "../actions/create-task.action";
import { updateTaskAction } from "../actions/update-task.action";
import { taskSchema, type TaskInput } from "../schemas/task.schema";
interface TaskFormProps {
  task?: TaskInput & { id: string };
}
export function TaskForm({ task }: TaskFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const hydrated = useHydrated();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: task ?? { title: "", description: "" },
  });
  async function submit(values: TaskInput) {
    setError("");
    try {
      const result = task
        ? await updateTaskAction({ ...values, id: task.id })
        : await createTaskAction(values);
      if (!result?.data?.ok) {
        setError("Unable to save this task. Please try again.");
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      router.push(`/dashboard/tasks/${result.data.data.id}`);
      router.refresh();
    } catch {
      setError("Unable to save this task. Please try again.");
    }
  }
  return (
    <form
      method="post"
      data-hydrated={hydrated}
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit(submit)(event);
      }}
      className="max-w-xl space-y-5"
    >
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          {...register("title")}
          aria-invalid={!!errors.title}
        />
        <p className="text-destructive text-sm">{errors.title?.message}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={6}
          {...register("description")}
          aria-invalid={!!errors.description}
        />
        <p className="text-destructive text-sm">
          {errors.description?.message}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <Button type="submit" disabled={!hydrated || isSubmitting}>
        {task ? "Save changes" : "Create task"}
      </Button>
    </form>
  );
}
