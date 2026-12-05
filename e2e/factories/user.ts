import { randomUUID } from "node:crypto";

export function createUser() {
  return {
    name: "Test User",
    email: `${randomUUID()}@example.test`,
    password: "test-password-123",
  };
}
export type TestUser = ReturnType<typeof createUser>;
