import { randomUUID } from "node:crypto";

export function createTask() {
  return { title: `Task ${randomUUID()}`, description: "Task details" };
}
