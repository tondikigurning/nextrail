"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useHydrated } from "@/components/shared/use-hydrated";
import { create{{singularPascal}}Action } from "../actions/create-{{singularKebab}}.action";
import { update{{singularPascal}}Action } from "../actions/update-{{singularKebab}}.action";
import { {{singularCamel}}Schema, type {{singularPascal}}Input } from "../schemas/{{singularKebab}}.schema";

interface {{singularPascal}}FormProps {
  record?: {{singularPascal}}Input & { id: string };
}

export function {{singularPascal}}Form({ record }: {{singularPascal}}FormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const hydrated = useHydrated();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{{singularPascal}}Input>({
    resolver: zodResolver({{singularCamel}}Schema),
    defaultValues: record ?? { title: "", description: "" },
  });

  async function submit(values: {{singularPascal}}Input) {
    setError("");
    try {
      const result = record
        ? await update{{singularPascal}}Action({ ...values, id: record.id })
        : await create{{singularPascal}}Action(values);
      if (!result?.data?.ok) {
        setError("Unable to save this {{singularLabel}}. Please try again.");
        return;
      }
      router.push(`/dashboard/{{pluralKebab}}/${result.data.data.id}`);
      router.refresh();
    } catch {
      setError("Unable to save this {{singularLabel}}. Please try again.");
    }
  }

  return (
    <form
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit(submit)(event);
      }}
      className="max-w-xl space-y-5"
    >
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...register("title")} aria-invalid={!!errors.title} />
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
        <p className="text-destructive text-sm">{errors.description?.message}</p>
      </div>
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      <Button type="submit" disabled={!hydrated || isSubmitting}>
        {record ? "Save changes" : "Create {{singularLabel}}"}
      </Button>
    </form>
  );
}
