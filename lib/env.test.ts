import { describe, expect, it } from "vitest";
import { serverSchema } from "./env";

const valid = {
  DATABASE_URL: "postgres://localhost/test",
  BETTER_AUTH_URL: "http://localhost:3000",
  BETTER_AUTH_SECRET: "x".repeat(32),
};
describe("environment validation", () => {
  it("accepts required values and empty optional credentials", () => {
    expect(
      serverSchema.safeParse({
        ...valid,
        GOOGLE_CLIENT_ID: "",
        GOOGLE_CLIENT_SECRET: "",
      }).success,
    ).toBe(true);
  });
  it("rejects missing or invalid configuration", () => {
    expect(
      serverSchema.safeParse({
        ...valid,
        DATABASE_URL: "invalid",
        BETTER_AUTH_SECRET: "short",
      }).success,
    ).toBe(false);
  });
  it("rejects incomplete OAuth credentials", () => {
    expect(
      serverSchema.safeParse({ ...valid, GOOGLE_CLIENT_ID: "id" }).success,
    ).toBe(false);
  });
});
