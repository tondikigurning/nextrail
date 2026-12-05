import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import type { Result } from "@/lib/result";
import { tasks } from "../db/schema";
import type { TaskInput } from "../schemas/task.schema";
import type { ToggleTaskInput } from "../schemas/toggle-task.schema";
import type { UpdateTaskInput } from "../schemas/update-task.schema";
type Task = typeof tasks.$inferSelect;
type TaskResult = Result<Task, "NOT_FOUND">;
const missing = { ok: false, error: "NOT_FOUND" } as const;
export const taskService = {
  async list(userId: string): Promise<Result<Task[]>> {
    const data = await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt));
    return { ok: true, data };
  },
  async get(userId: string, id: string): Promise<TaskResult> {
    const [data] = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .limit(1);
    return data ? { ok: true, data } : missing;
  },
  async create(userId: string, input: TaskInput): Promise<TaskResult> {
    const [data] = await db
      .insert(tasks)
      .values({ ...input, userId })
      .returning();
    if (!data) throw new Error("Task insert returned no row");
    return { ok: true, data };
  },
  async update(userId: string, input: UpdateTaskInput): Promise<TaskResult> {
    const { id, ...values } = input;
    const [data] = await db
      .update(tasks)
      .set(values)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();
    return data ? { ok: true, data } : missing;
  },
  async toggle(userId: string, input: ToggleTaskInput): Promise<TaskResult> {
    const [data] = await db
      .update(tasks)
      .set({ completed: input.completed })
      .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)))
      .returning();
    return data ? { ok: true, data } : missing;
  },
  async delete(userId: string, id: string): Promise<TaskResult> {
    const [data] = await db
      .delete(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();
    return data ? { ok: true, data } : missing;
  },
};
