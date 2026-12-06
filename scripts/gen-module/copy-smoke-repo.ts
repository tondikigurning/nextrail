import { copyFileSync, lstatSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const smokeTest = "scripts/gen-module.smoke.test.ts";

export function copySmokeRepo(
  root: string,
  destination: string,
  paths: string[],
) {
  for (const path of new Set(paths)) {
    if (
      !path ||
      path === smokeTest ||
      path === ".claude" ||
      path.startsWith(".claude/")
    )
      continue;
    if (
      path
        .split("/")
        .some((part) => /^\.env(?:\.|$)/.test(part) && part !== ".env.example")
    )
      continue;
    const source = join(root, path);
    if (!lstatSync(source, { throwIfNoEntry: false })?.isFile()) continue;
    const target = join(destination, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target);
  }
}
