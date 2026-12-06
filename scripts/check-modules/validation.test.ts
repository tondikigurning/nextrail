import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkModules } from "./validation";

const tempRoot = resolve(tmpdir());
const fixtures: string[] = [];
const requirements = [
  "e2e/snippets.spec.ts",
  "modules/snippets/__tests__/snippet.service.test.ts",
  "modules/snippets/__tests__/snippet.schema.test.ts",
];

function write(root: string, path: string, content: string) {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function fixture(route = "snippets") {
  const root = mkdtempSync(join(tempRoot, "nextrail-module-check-"));
  fixtures.push(root);
  write(
    root,
    "components/layout/dashboard-nav.ts",
    `export const dashboardNav = [
  { href: "/dashboard/${route}", label: "Module" },
  { href: "/dashboard", label: "Home" },
  { href: "https://example.test/dashboard/help", label: "Help" },
];\n`,
  );
  return root;
}

afterEach(() => {
  for (const root of fixtures.splice(0)) {
    if (dirname(root) !== tempRoot) throw new Error("Invalid fixture path");
    rmSync(root, { recursive: true, force: true });
  }
});

describe("checkModules", () => {
  it("accepts the tasks reference and its description field", () => {
    const root = fixture("tasks");
    for (const path of [
      "e2e/tasks.spec.ts",
      "e2e/pages/tasks-page.ts",
      "e2e/factories/task.ts",
      "modules/tasks/schemas/task.schema.ts",
      "modules/tasks/__tests__/task.schema.test.ts",
      "modules/tasks/__tests__/task.service.test.ts",
    ]) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      copyFileSync(path, join(root, path));
    }
    expect(checkModules(root)).toEqual([]);
  });

  it.each([
    [requirements[0], "is missing e2e/snippets.spec.ts"],
    [requirements[1], "is missing a service unit test"],
    [requirements[2], "is missing a schema unit test"],
  ])("rejects a dashboard module without %s", (missing, diagnostic) => {
    const root = fixture();
    for (const path of requirements) {
      if (path !== missing) write(root, path, "export {};\n");
    }
    write(
      root,
      "modules/snippets/__tests__/snippet.service.integration.test.ts",
      "export {};\n",
    );
    expect(checkModules(root)).toEqual([
      expect.stringContaining(`/dashboard/snippets ${diagnostic}`),
    ]);
  });

  it("reports unfinished markers in every scan root with line numbers", () => {
    const root = fixture();
    const paths = [
      "modules/snippets/index.ts",
      "app/dashboard/snippets/page.tsx",
      "e2e/support/database.ts",
    ];
    for (const path of requirements) write(root, path, "export {};\n");
    for (const path of paths)
      write(root, path, "\r\n// @gen-module-todo: customize\r\n");
    expect(checkModules(root)).toEqual(
      paths
        .sort()
        .map((path) => `${path}:2 Unfinished @gen-module-todo marker.`),
    );
  });

  it("reports reserved fields after markers are removed", () => {
    const root = fixture();
    for (const path of requirements) write(root, path, "export {};\n");
    write(
      root,
      "modules/snippets/index.ts",
      'export const record = { scaffoldDescription: "" };\n',
    );
    write(
      root,
      "e2e/factories/snippet.ts",
      'export const key = "scaffold_url";\n',
    );
    expect(checkModules(root)).toEqual([
      "e2e/factories/snippet.ts:1 Reserved scaffold field scaffold_url.",
      "modules/snippets/index.ts:1 Reserved scaffold field scaffoldDescription.",
    ]);
  });
});
