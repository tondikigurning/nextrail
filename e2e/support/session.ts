import type { Page } from "@playwright/test";
import type { testDatabase } from "./database";

export async function startSession(
  page: Page,
  database: ReturnType<typeof testDatabase>,
  userId: string,
) {
  const value = await database.seedSession(userId);
  await page
    .context()
    .addCookies([
      {
        name: "better-auth.session_token",
        value,
        url: "http://localhost:3100",
      },
    ]);
}
