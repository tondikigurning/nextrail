import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkEnvExample } from "./check-env";

describe("environment example synchronization", () => {
  const example = readFileSync(".env.example", "utf8");
  it("accepts the current example", () =>
    expect(() => checkEnvExample(example)).not.toThrow());
  it("rejects missing, extra, and duplicate variables", () => {
    expect(() =>
      checkEnvExample(example.replace(/^DATABASE_URL=.*\r?\n/m, "")),
    ).toThrow();
    expect(() => checkEnvExample(`${example}\nEXTRA=value\n`)).toThrow();
    expect(() => checkEnvExample(`${example}\nDATABASE_URL=value\n`)).toThrow();
  });
});
