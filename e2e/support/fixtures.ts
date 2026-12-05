import { test as base, expect } from "@playwright/test";
import { createUser, type TestUser } from "../factories/user";
import { testDatabase } from "./database";

type Fixtures = { user: TestUser; database: ReturnType<typeof testDatabase> };
export const test = base.extend<Fixtures>({
  database: async ({}, runFixture) => {
    const database = testDatabase();
    try {
      await runFixture(database);
    } finally {
      await database.close();
    }
  },
  user: async ({ database }, runFixture) => {
    const user = createUser();
    try {
      await runFixture(user);
    } finally {
      await database.resetUser(user);
    }
  },
});
export { expect };
