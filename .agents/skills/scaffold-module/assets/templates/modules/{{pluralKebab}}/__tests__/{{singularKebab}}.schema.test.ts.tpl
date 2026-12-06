// @gen-module-todo: cover domain-specific validation.
import { describe, expect, it } from "vitest";
import { {{singularCamel}}Schema, {{singularCamel}}IdSchema, update{{singularPascal}}Schema } from "../index";

const id = "01900000-0000-7000-8000-000000000001";
const input = { title: "  Example  ", scaffoldDescription: " Text ", scaffoldUrl: "https://example.test/source" };

describe("{{singularLabel}} schemas", () => {
  it("should trim the fields when the input is valid", () => {
    expect({{singularCamel}}Schema.parse(input)).toEqual({ title: "Example", scaffoldDescription: "Text",
      scaffoldUrl: input.scaffoldUrl });
  });

  it("should reject invalid fields when the title is blank or a field is too long", () => {
    expect({{singularCamel}}Schema.safeParse({ ...input, title: "  " }).success).toBe(false);
    expect({{singularCamel}}Schema.safeParse({ ...input, title: "x".repeat(121) }).success).toBe(false);
    expect({{singularCamel}}Schema.safeParse({ ...input, scaffoldDescription: "x".repeat(2001) }).success).toBe(false);
  });

  it("should reject a non-HTTP URL when one is supplied", () => {
    expect({{singularCamel}}Schema.safeParse({ ...input, scaffoldUrl: "javascript:alert(1)" }).success).toBe(false);
  });

  it("should require a UUID when validating a lookup or update", () => {
    expect({{singularCamel}}IdSchema.safeParse({ id: "invalid" }).success).toBe(false);
    expect(update{{singularPascal}}Schema.safeParse({ ...input, id: "invalid" }).success).toBe(false);
    expect(update{{singularPascal}}Schema.parse({ ...input, id })).toEqual({
      id,
      title: "Example",
      scaffoldDescription: "Text",
      scaffoldUrl: input.scaffoldUrl,
    });
  });
});
