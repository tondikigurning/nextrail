// @gen-module-todo: customize the persisted fields.
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import type { Result } from "@/lib/result";
import { {{pluralCamel}} as table } from "../db/schema";
import type { {{singularPascal}}Input } from "../schemas/{{singularKebab}}.schema";
import type { Update{{singularPascal}}Input } from "../schemas/update-{{singularKebab}}.schema";

type RecordRow = typeof table.$inferSelect;
type RecordResult = Result<RecordRow, "NOT_FOUND">;
const missing = { ok: false, error: "NOT_FOUND" } as const;

export const {{singularCamel}}Service = {
  async list(userId: string): Promise<Result<RecordRow[]>> {
    const data = await db
      .select()
      .from(table)
      .where(eq(table.userId, userId))
      .orderBy(desc(table.createdAt));
    return { ok: true, data };
  },
  async get(userId: string, id: string): Promise<RecordResult> {
    const [data] = await db
      .select()
      .from(table)
      .where(and(eq(table.id, id), eq(table.userId, userId)))
      .limit(1);
    return data ? { ok: true, data } : missing;
  },
  async create(userId: string, { title, scaffoldDescription, scaffoldUrl }: {{singularPascal}}Input): Promise<Result<RecordRow>> {
    const [data] = await db
      .insert(table)
      .values({ title, scaffoldDescription, scaffoldUrl, userId })
      .returning();
    if (!data) throw new Error("{{singularPascal}} insert returned no row");
    return { ok: true, data };
  },
  async update(userId: string, { id, title, scaffoldDescription, scaffoldUrl }: Update{{singularPascal}}Input): Promise<RecordResult> {
    const [data] = await db
      .update(table)
      .set({ title, scaffoldDescription, scaffoldUrl })
      .where(and(eq(table.id, id), eq(table.userId, userId)))
      .returning();
    return data ? { ok: true, data } : missing;
  },
  async delete(userId: string, id: string): Promise<RecordResult> {
    const [data] = await db
      .delete(table)
      .where(and(eq(table.id, id), eq(table.userId, userId)))
      .returning();
    return data ? { ok: true, data } : missing;
  },
};
