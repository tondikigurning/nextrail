import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig, devices } from "@playwright/test";

for (const file of [".env.local", ".env"])
  if (existsSync(file)) loadEnvFile(file);

const baseURL = "http://localhost:3100";
const development = process.env.E2E_DEV === "1";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: 2,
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
    command: development
      ? "pnpm dev --port 3100"
      : "pnpm build && node scripts/prepare-standalone.mjs && node .next/standalone/server.js",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300_000,
    env: { BETTER_AUTH_URL: baseURL, PORT: "3100", HOSTNAME: "127.0.0.1" },
  },
});
