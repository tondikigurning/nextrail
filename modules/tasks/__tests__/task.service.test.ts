import { beforeEach, describe, expect, it, vi } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";
const mocks = vi.hoisted(() => {
  const returning = vi.fn();
  const where = vi.fn((condition: SQL | undefined) => {
    void condition;
    return { returning, limit: returning, orderBy: returning };
  });
  const set = vi.fn(() => ({ where }));
  const values = vi.fn(() => ({ returning }));
  return {
    returning,
    where,
    set,
    values,
    db: {
      select: vi.fn(() => ({ from: () => ({ where }) })),
      insert: vi.fn(() => ({ values })),
      update: vi.fn(() => ({ set })),
      delete: vi.fn(() => ({ where })),
    },
  };
});
vi.mock("@/lib/db", () => ({ db: mocks.db }));
import { taskService } from "../services/task.service";
const owner = "01900000-0000-7000-8000-000000000011";
const id = "01900000-0000-7000-8000-000000000012";
const row = {
  id,
  userId: owner,
  title: "Task",
  description: "",
  completed: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};
function expectOwnerPredicate() {
  const predicate = mocks.where.mock.calls.at(-1)?.[0] as SQL;
  const query = new PgDialect({ casing: "snake_case" }).sqlToQuery(predicate);
  expect(query.sql).toContain('"user_id"');
  expect(query.params).toContain(owner);
}
describe("task service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.returning.mockResolvedValue([row]);
  });
  it("lists only the acting user's tasks", async () => {
    expect(await taskService.list(owner)).toEqual({ ok: true, data: [row] });
    expectOwnerPredicate();
  });
  it("creates a task owned by the acting user", async () => {
    expect(
      await taskService.create(owner, { title: "Task", description: "" }),
    ).toEqual({ ok: true, data: row });
    expect(mocks.values).toHaveBeenCalledWith({
      userId: owner,
      title: "Task",
      description: "",
    });
  });
  it("scopes reads, edits, toggles and deletes to the owner", async () => {
    await taskService.get(owner, id);
    expectOwnerPredicate();
    await taskService.update(owner, { id, title: "Changed", description: "" });
    expectOwnerPredicate();
    await taskService.toggle(owner, { id, completed: true });
    expectOwnerPredicate();
    await taskService.delete(owner, id);
    expectOwnerPredicate();
    expect(mocks.set).toHaveBeenCalledWith({ completed: true });
  });
  it("returns not found for missing or another user's task", async () => {
    mocks.returning.mockResolvedValue([]);
    expect(await taskService.get(owner, id)).toEqual({
      ok: false,
      error: "NOT_FOUND",
    });
    expect(
      await taskService.update(owner, { id, title: "Task", description: "" }),
    ).toEqual({ ok: false, error: "NOT_FOUND" });
    expect(await taskService.toggle(owner, { id, completed: true })).toEqual({
      ok: false,
      error: "NOT_FOUND",
    });
    expect(await taskService.delete(owner, id)).toEqual({
      ok: false,
      error: "NOT_FOUND",
    });
  });
});
