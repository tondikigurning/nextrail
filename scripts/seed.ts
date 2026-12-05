import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import process from "node:process";
import { hashPassword } from "better-auth/crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { getSeedCredentials, getServerEnv } from "../lib/env";
import { createId } from "../lib/db/id";
import { logger } from "../lib/logger";
import { accounts, tasks, users } from "../lib/db/schema";

const examples = [
  {
    id: "01900000-0000-7000-8000-000000000001",
    title: "Explore the dashboard",
    description: "Take a look around your workspace.",
    completed: true,
  },
  {
    id: "01900000-0000-7000-8000-000000000002",
    title: "Create your first task",
    description: "Edit this task or add another one.",
    completed: false,
  },
];
async function seed() {
  for (const file of [".env.local", ".env"])
    if (existsSync(file)) loadEnvFile(file);
  const credentials = getSeedCredentials();
  const sql = postgres(getServerEnv().DATABASE_URL, { max: 1 });
  const db = drizzle(sql, { casing: "snake_case" });
  try {
    await db.transaction(async (tx) => {
      const email = credentials.DEMO_SEED_EMAIL.toLowerCase();
      const [existing] = await tx
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
      let userId = existing?.id;
      if (!userId) {
        userId = createId();
        await tx.insert(users).values({ id: userId, name: "Demo User", email });
        await tx.insert(accounts).values({
          id: createId(),
          userId,
          accountId: userId,
          providerId: "credential",
          password: await hashPassword(credentials.DEMO_SEED_PASSWORD),
        });
      }
      await tx
        .insert(tasks)
        .values(examples.map((task) => ({ ...task, userId })))
        .onConflictDoNothing();
    });
    logger.info("Demo seed complete");
  } finally {
    await sql.end();
  }
}
seed().catch(() => {
  logger.error(
    "Demo seed failed; check configuration and database connectivity",
  );
  process.exitCode = 1;
});
