import { defineConfig } from "vitest/config";
import path from "node:path";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

for (const file of [".env.local", ".env"])
  if (existsSync(file)) loadEnvFile(file);

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname) } },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["**/*.test.{ts,tsx}"],
          exclude: [
            "**/*.integration.test.{ts,tsx}",
            "**/node_modules/**",
            ".next/**",
          ],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["**/*.integration.test.{ts,tsx}"],
        },
      },
    ],
  },
});
