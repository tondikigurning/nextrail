import { describe, expect, it } from "vitest";
import { signInSchema } from "../schemas/sign-in.schema";
import { signUpSchema } from "../schemas/sign-up.schema";
describe("auth schemas", () => {
  it("validates sign-in credentials", () => {
    expect(
      signInSchema.safeParse({ email: "user@example.com", password: "secret" })
        .success,
    ).toBe(true);
    expect(signInSchema.safeParse({ email: "bad", password: "" }).success).toBe(
      false,
    );
  });
  it("requires a name and an eight character sign-up password", () => {
    expect(
      signUpSchema.safeParse({
        name: "User",
        email: "user@example.com",
        password: "password",
      }).success,
    ).toBe(true);
    expect(
      signUpSchema.safeParse({
        name: " ",
        email: "user@example.com",
        password: "short",
      }).success,
    ).toBe(false);
  });
});
