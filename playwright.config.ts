import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig, devices } from "@playwright/test";

for (const file of [".env.local", ".env"])
  if (existsSync(file)) loadEnvFile(file);

const baseURL = "http://localhost:3100";
const production = process.env.E2E_PRODUCTION === "1";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "artifacts/playwright-report", open: "never" }],
  ],
  outputDir: "artifacts/test-results",
  use: {
    baseURL,
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: production
      ? "node .next/standalone/server.js"
      : "pnpm dev --port 3100",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { BETTER_AUTH_URL: baseURL, PORT: "3100", HOSTNAME: "127.0.0.1" },
  },
});
