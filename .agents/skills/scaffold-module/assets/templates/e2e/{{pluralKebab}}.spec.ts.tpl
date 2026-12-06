// @gen-module-todo: assert the requested fields in the browser.
import { create{{singularPascal}} } from "./factories/{{singularKebab}}";
import { {{pluralPascal}}Page } from "./pages/{{pluralKebab}}-page";
import { test } from "./support/fixtures";
import { startSession } from "./support/session";

test("should show saved fields when a user creates a {{singularLabel}}", async ({
  page,
  user,
  database,
}) => {
  const userId = await database.seedUser(user);
  await startSession(page, database, userId);
  const records = new {{pluralPascal}}Page(page);
  const record = create{{singularPascal}}();
  await records.visit();
  await records.create(record);
  await records.expectDetails(record);
});

test("should show updated fields when a user edits a {{singularLabel}}", async ({
  page,
  user,
  database,
}) => {
  const userId = await database.seedUser(user);
  const original = create{{singularPascal}}();
  await database.seed{{singularPascal}}(userId, original);
  await startSession(page, database, userId);
  const records = new {{pluralPascal}}Page(page);
  const updated = create{{singularPascal}}();
  await records.visit();
  await records.open(original.title);
  await records.edit(updated);
  await records.expectDetails(updated);
});
