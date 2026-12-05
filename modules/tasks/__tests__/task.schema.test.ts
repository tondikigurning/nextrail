import { describe, expect, it } from "vitest";
import {
  taskSchema,
  taskIdSchema,
  toggleTaskSchema,
  updateTaskSchema,
} from "../index";
const id = "01900000-0000-7000-8000-000000000001";
describe("task schemas", () => {
  it("trims valid input", () => {
    expect(
      taskSchema.parse({ title: "  Task  ", description: " Text " }),
    ).toEqual({ title: "Task", description: "Text" });
  });
  it("rejects blank or oversized fields", () => {
    expect(taskSchema.safeParse({ title: "  ", description: "" }).success).toBe(
      false,
    );
    expect(
      taskSchema.safeParse({ title: "x".repeat(121), description: "" }).success,
    ).toBe(false);
    expect(
      taskSchema.safeParse({ title: "x", description: "x".repeat(2001) })
        .success,
    ).toBe(false);
  });
  it("requires valid IDs and boolean completion", () => {
    expect(taskIdSchema.safeParse({ id: "not-an-id" }).success).toBe(false);
    expect(toggleTaskSchema.safeParse({ id, completed: true }).success).toBe(
      true,
    );
    expect(toggleTaskSchema.safeParse({ id, completed: "true" }).success).toBe(
      false,
    );
    expect(
      updateTaskSchema.safeParse({ id, title: "ok", description: "" }).success,
    ).toBe(true);
  });
});
