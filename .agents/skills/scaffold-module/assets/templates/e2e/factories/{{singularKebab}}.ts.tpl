// @gen-module-todo: generate valid values for the requested fields.
import { randomUUID } from "node:crypto";
import type { {{singularPascal}}Input } from "@/modules/{{pluralKebab}}";

export function create{{singularPascal}}(): {{singularPascal}}Input {
  const id = randomUUID();
  return {
    title: `{{singularLabel}} ${id}`,
    scaffoldDescription: `Details for ${id}`,
    scaffoldUrl: `https://example.test/source/${id}`,
  };
}
