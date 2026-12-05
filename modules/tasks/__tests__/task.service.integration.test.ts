import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { createId } from "@/lib/db/id";
import { tasks, users } from "@/lib/db/schema";
import { taskService } from "../services/task.service";

describe("task service with PostgreSQL", () => {
  let owner: string;
  let other: string;

  beforeEach(async () => {
    owner = createId();
    other = createId();
    await db.insert(users).values([
      { id: owner, name: "Owner", email: `${owner}@example.test` },
      { id: other, name: "Other", email: `${other}@example.test` },
    ]);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, owner));
    await db.delete(users).where(eq(users.id, other));
  });

  it("persists task creation, reads, updates, toggles and deletion", async () => {
    const created = await taskService.create(owner, {
      title: "First",
      description: "Details",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) throw new Error("Task creation failed");
    const id = created.data.id;
    expect(await taskService.get(owner, id)).toMatchObject({
      ok: true,
      data: { title: "First", userId: owner },
    });
    expect(await taskService.list(owner)).toMatchObject({
      ok: true,
      data: [{ id }],
    });
    expect(
      await taskService.update(owner, {
        id,
        title: "Edited",
        description: "Updated",
      }),
    ).toMatchObject({
      ok: true,
      data: { title: "Edited", description: "Updated" },
    });
    expect(
      await taskService.toggle(owner, { id, completed: true }),
    ).toMatchObject({ ok: true, data: { completed: true } });
    expect(await taskService.delete(owner, id)).toMatchObject({
      ok: true,
      data: { id },
    });
    expect(await taskService.get(owner, id)).toEqual({
      ok: false,
      error: "NOT_FOUND",
    });
    expect(await taskService.list(owner)).toEqual({ ok: true, data: [] });
  });

  it("isolates another user's tasks from reads and mutations", async () => {
    const created = await taskService.create(owner, {
      title: "Private",
      description: "",
    });
    if (!created.ok) throw new Error("Task creation failed");
    const id = created.data.id;
    const missing = { ok: false, error: "NOT_FOUND" };
    expect(await taskService.list(other)).toEqual({ ok: true, data: [] });
    expect(await taskService.get(other, id)).toEqual(missing);
    expect(
      await taskService.update(other, {
        id,
        title: "Changed",
        description: "",
      }),
    ).toEqual(missing);
    expect(await taskService.toggle(other, { id, completed: true })).toEqual(
      missing,
    );
    expect(await taskService.delete(other, id)).toEqual(missing);
    expect(await taskService.get(owner, id)).toMatchObject({
      ok: true,
      data: { title: "Private", completed: false },
    });
  });

  it("deletes owned tasks when their user is removed", async () => {
    const created = await taskService.create(owner, {
      title: "Cascade",
      description: "",
    });
    if (!created.ok) throw new Error("Task creation failed");
    await db.delete(users).where(eq(users.id, owner));
    expect(
      await db.select().from(tasks).where(eq(tasks.id, created.data.id)),
    ).toEqual([]);
  });
});
