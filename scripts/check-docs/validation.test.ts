import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkDocs } from "./validation";

describe("checkDocs", () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "nextrail-check-docs-"));
    mkdirSync(join(root, "docs", "guides"), { recursive: true });
    for (const file of ["README.md", "AGENTS.md", "CONTRIBUTING.md"]) {
      writeFileSync(join(root, file), "");
    }
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({
        scripts: { verify: "check", "db:migrate": "migrate", e2e: "test" },
        devDependencies: { "@playwright/test": "1.0.0" },
      }),
    );
  });

  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
  });

  it("should accept scripts, install, and installed executables in command examples", () => {
    writeFileSync(
      join(root, "README.md"),
      [
        "Run `pnpm run verify` or `pnpm.cmd db:migrate`.",
        "```bash",
        "pnpm install --frozen-lockfile && pnpm db:migrate",
        "E2E_DEV=1 pnpm e2e",
        "pnpm exec playwright install chromium",
        "```",
        "```mermaid",
        "pnpm unchecked",
        "```",
      ].join("\n"),
    );

    expect(checkDocs(root)).toEqual([]);
  });

  it("should report unknown scripts and absent executables with their file paths", () => {
    const guide = join("docs", "guides", "testing.md");
    writeFileSync(
      join(root, guide),
      "Use `pnpm exec playwright-cli snapshot`.",
    );
    writeFileSync(
      join(root, "AGENTS.md"),
      "Run `pnpm virify` or `pnpm run install` instead.",
    );
    writeFileSync(
      join(root, "CONTRIBUTING.md"),
      "```powershell\npnpm.cmd verify; pnpm.cmd buildd\n```",
    );

    expect(checkDocs(root)).toEqual([
      "AGENTS.md: Unknown command `pnpm virify`",
      "AGENTS.md: Unknown command `pnpm run install`",
      "CONTRIBUTING.md: Unknown command `pnpm buildd`",
      `${guide}: Unknown command \`pnpm exec playwright-cli\``,
    ]);
  });
});
