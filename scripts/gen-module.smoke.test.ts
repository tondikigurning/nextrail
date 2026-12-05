import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { expect, it } from "vitest";

const root = process.cwd();
const windows = process.platform === "win32";
const smokeTest = "scripts/gen-module.smoke.test.ts";

function run(command: string, args: string[], cwd: string) {
  const child = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    timeout: 60_000,
  });
  if (child.error || child.status !== 0) {
    throw new Error(
      [
        `${command} ${args.join(" ")} failed`,
        child.error?.message,
        child.stdout,
        child.stderr,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
  return child.stdout;
}

function pnpm(cwd: string, ...args: string[]) {
  // Arguments are fixed except for the internally derived kebab-case sample name.
  // The Windows shim requires cmd.exe.
  return windows
    ? run("cmd.exe", ["/d", "/c", "pnpm.cmd", ...args], cwd)
    : run("pnpm", args, cwd);
}

it("should pass typecheck, lint, and unit tests when a module is generated untouched", () => {
  const tempRoot = resolve(tmpdir());
  const copy = mkdtempSync(join(tempRoot, "nextrail-generator-smoke-"));
  try {
    const paths = run(
      "git",
      ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
      root,
    );
    for (const path of new Set(paths.split("\0"))) {
      // Omit this test from the copy so its unit suite cannot recurse.
      if (!path || path === smokeTest || !existsSync(join(root, path)))
        continue;
      if (
        path
          .split("/")
          .some(
            (part) => /^\.env(?:\.|$)/.test(part) && part !== ".env.example",
          )
      ) {
        continue;
      }
      const destination = join(copy, path);
      mkdirSync(dirname(destination), { recursive: true });
      copyFileSync(join(root, path), destination);
    }
    symlinkSync(
      join(root, "node_modules"),
      join(copy, "node_modules"),
      windows ? "junction" : "dir",
    );

    let name = "team-member";
    for (
      let attempt = 1;
      [`modules/${name}`, `modules/${name}s`, `app/dashboard/${name}s`].some(
        (path) => existsSync(join(copy, path)),
      );
      attempt++
    ) {
      name = `smoke-${attempt}-team-member`;
    }
    const output = pnpm(copy, "gen:module", name);
    expect(output).toContain(`modules/${name}s/db/schema.ts`);
    expect(output).toContain(`e2e/${name}s.spec.ts`);
    expect(output).toContain("pnpm db:generate");
    pnpm(copy, "typecheck");
    pnpm(copy, "lint");
    const tests = pnpm(copy, "test", "--reporter=verbose");
    expect(tests).toContain(`${name}.schema.test.ts`);
    expect(tests).toContain(`${name}.service.test.ts`);
    const e2eTests = pnpm(copy, "e2e", "--list", `e2e/${name}s.spec.ts`);
    expect(e2eTests).toContain("Total: 2 tests in 1 file");
  } finally {
    if (dirname(copy) !== tempRoot)
      throw new Error("Invalid smoke-test directory");
    rmSync(copy, { recursive: true, force: true });
  }
}, 330_000);
