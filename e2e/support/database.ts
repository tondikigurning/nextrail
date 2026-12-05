import { randomUUID } from "node:crypto";
import { hashPassword, makeSignature } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { createId } from "@/lib/db/id";
import { accounts, sessions, tasks, users } from "@/lib/db/schema";
import { getServerEnv } from "@/lib/env";
import type { TestUser } from "../factories/user";

export function testDatabase() {
  const sql = postgres(getServerEnv().DATABASE_URL, { max: 1 });
  const db = drizzle(sql, { casing: "snake_case" });
  return {
    async seedUser(user: TestUser) {
      const id = createId();
      await db.transaction(async (tx) => {
        await tx
          .insert(users)
          .values({ id, name: user.name, email: user.email });
        await tx.insert(accounts).values({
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
      await db.insert(tasks).values({ ...task, userId });
    },
    async seedSession(userId: string) {
      const token = randomUUID();
      await db.insert(sessions).values({
        id: createId(),
        userId,
        token,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });
      return `${token}.${await makeSignature(token, getServerEnv().BETTER_AUTH_SECRET)}`;
    },
    async resetUser(user: TestUser) {
      await db.delete(users).where(eq(users.email, user.email));
    },
    async close() {
      await sql.end();
    },
  };
}
