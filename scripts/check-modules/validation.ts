import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { readDashboardNav } from "../gen-module/registrations";

const navPath = "components/layout/dashboard-nav.ts";
const scanRoots = ["modules", "app/dashboard", "e2e"];
const marker = /@gen-module-todo\b/;
const placeholder = /\bscaffold[-_]?(?:description|url)\b/i;
const dashboardModule = /^\/dashboard\/([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\/?$/;

function listFiles(root: string, path: string): string[] {
  return readdirSync(join(root, path), { withFileTypes: true }).flatMap(
    (entry) => {
      const child = `${path}/${entry.name}`;
      if (entry.isDirectory()) return listFiles(root, child);
      return entry.isFile() ? [child] : [];
    },
  );
}

export function checkModules(root: string) {
  const errors: string[] = [];
  const files = new Set(
    scanRoots
      .flatMap((path) =>
        existsSync(join(root, path)) ? listFiles(root, path) : [],
      )
      .sort(),
  );
  for (const path of files) {
    const lines = readFileSync(join(root, path), "utf8").split(/\r?\n/);
    for (const [index, line] of lines.entries()) {
      const location = `${path}:${index + 1}`;
      if (marker.test(line))
        errors.push(`${location} Unfinished @gen-module-todo marker.`);
      const field = line.match(placeholder)?.[0];
      if (field) errors.push(`${location} Reserved scaffold field ${field}.`);
    }
  }

  const { entries } = readDashboardNav(
    readFileSync(join(root, navPath), "utf8"),
  );
  for (const { href } of entries) {
    const moduleName = href.match(dashboardModule)?.[1];
    if (!moduleName) continue;

    const spec = `e2e/${moduleName}.spec.ts`;
    if (!files.has(spec)) errors.push(`${navPath} ${href} is missing ${spec}.`);

    const testDir = `modules/${moduleName}/__tests__/`;
    const tests = [...files].filter((path) => path.startsWith(testDir));
    for (const kind of ["service", "schema"]) {
      const suffix = new RegExp(`\\.${kind}\\.test\\.tsx?$`);
      if (!tests.some((path) => suffix.test(path))) {
        errors.push(
          `${navPath} ${href} is missing a ${kind} unit test under ${testDir}.`,
        );
      }
    }
  }
  return errors;
}
