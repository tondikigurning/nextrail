import { randomUUID } from "node:crypto";
import { hashPassword, makeSignature } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import type { PgInsertValue, PgTable } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { createId } from "@/lib/db/id";
import * as schema from "@/lib/db/schema";
import { getServerEnv } from "@/lib/env";
import type { TestUser } from "../factories/user";

export function testDatabase() {
  const sql = postgres(getServerEnv().DATABASE_URL, { max: 1 });
  const db = drizzle(sql, { casing: "snake_case" });

  async function seedRecord<Table extends PgTable>(
    table: Table,
    record: PgInsertValue<Table>,
  ) {
    await db.insert(table).values(record);
  }

  return {
    async seedUser(user: TestUser) {
      const id = createId();
      await db.transaction(async (tx) => {
        await tx
          .insert(schema.users)
          .values({ id, name: user.name, email: user.email });
        await tx.insert(schema.accounts).values({
          id: createId(),
          userId: id,
          accountId: id,
          providerId: "credential",
          password: await hashPassword(user.password),
        });
      });
      return id;
    },
    async seedTask(
      userId: string,
      task: { title: string; description: string },
    ) {
      await seedRecord(schema.tasks, { ...task, userId });
    },
    // Insert generated module seed methods here.
    async seedSession(userId: string) {
      const token = randomUUID();
      await db.insert(schema.sessions).values({
        id: createId(),
        userId,
        token,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });
      return `${token}.${await makeSignature(token, getServerEnv().BETTER_AUTH_SECRET)}`;
    },
    async resetUser(user: TestUser) {
      await db.delete(schema.users).where(eq(schema.users.email, user.email));
    },
    async close() {
      await sql.end();
    },
  };
}
