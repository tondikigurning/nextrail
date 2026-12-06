import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { generateModule } from "./generate";
import { moduleNames } from "./names";

const schemaPath = "lib/db/schema.ts";
const navPath = "components/layout/dashboard-nav.ts";
const templatesPath = ".agents/skills/scaffold-module/assets/templates";
const tempRoot = resolve(tmpdir());
const fixtures: string[] = [];

function fixture() {
  const root = mkdtempSync(join(tempRoot, "nextrail-generator-"));
  fixtures.push(root);
  mkdirSync(join(root, "modules"));
  mkdirSync(join(root, "app/dashboard"), { recursive: true });
  for (const path of [schemaPath, navPath, templatesPath]) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
  }
  cpSync(templatesPath, join(root, templatesPath), { recursive: true });
  writeFileSync(
    join(root, schemaPath),
    'export { users, usersRelations } from "@/modules/auth/db/schema";\n',
  );
  writeFileSync(
    join(root, navPath),
    'export const dashboardNav = [\n  { href: "/dashboard/tasks", label: "Tasks" },\n];\n',
  );
  return root;
}

afterEach(() => {
  for (const root of fixtures.splice(0)) {
    if (dirname(root) !== tempRoot) throw new Error("Invalid fixture path");
    rmSync(root, { recursive: true, force: true });
  }
});

function read(root: string, path: string) {
  return readFileSync(join(root, path), "utf8");
}

describe("module generator", () => {
  it("should derive stable names when given a singular or plural noun", () => {
    expect(moduleNames("people")).toEqual(moduleNames("person"));
    expect(moduleNames("team-members")).toEqual(moduleNames("team-member"));
    expect(moduleNames("team-member")).toMatchObject({
      singularKebab: "team-member",
      pluralKebab: "team-members",
      singularPascal: "TeamMember",
      pluralCamel: "teamMembers",
      tableName: "team_members",
    });
  });

  it.each([
    "",
    "../asset",
    "TeamMember",
    "team_member",
    "team--member",
    "con",
    "a".repeat(41),
  ])("should reject %j when it cannot produce portable names", (name) =>
    expect(() => moduleNames(name)).toThrow(),
  );

  it("should report the same paths without writes when dry-run is set", () => {
    const root = fixture();
    const schema = read(root, schemaPath);
    const nav = read(root, navPath);
    const paths = generateModule(root, "team-member", true);
    expect(paths).toEqual(paths.toSorted());
    expect(paths).toContain("app/dashboard/team-members/[id]/edit/page.tsx");
    expect(paths).toContain("modules/team-members/db/schema.ts");
    expect(paths.filter((path) => existsSync(join(root, path)))).toEqual([
      navPath,
      schemaPath,
    ]);
    expect(read(root, schemaPath)).toBe(schema);
    expect(read(root, navPath)).toBe(nav);
    expect(existsSync(join(root, ".gen-module.lock"))).toBe(false);
    expect(generateModule(root, "team-member")).toEqual(paths);
  });

  it("should render identical files when equivalent names are run in clean copies", () => {
    const one = fixture();
    const two = fixture();
    const paths = generateModule(one, "person");
    expect(generateModule(two, "people")).toEqual(paths);
    for (const path of paths) expect(read(one, path)).toBe(read(two, path));
    expect(read(one, schemaPath)).toContain(
      'export { people, peopleRelations } from "@/modules/people/db/schema";',
    );
    expect(read(one, navPath)).toContain(
      '{ href: "/dashboard/people", label: "People" }',
    );
  });

  it("should preserve files and registration when an existing module is requested", () => {
    const root = fixture();
    const paths = generateModule(root, "note");
    const files = paths.map((path) => read(root, path));
    expect(() => generateModule(root, "notes")).toThrow(
      "Already exists: modules/notes",
    );
    expect(paths.map((path) => read(root, path))).toEqual(files);
  });

  it("should refuse generation when a dashboard destination or schema export conflicts", () => {
    const root = fixture();
    mkdirSync(join(root, "app/dashboard/notes"));
    expect(() => generateModule(root, "note")).toThrow(
      "Already exists: app/dashboard/notes",
    );
    expect(() => generateModule(root, "user")).toThrow(
      "Conflicting schema export: users",
    );
    expect(existsSync(join(root, "modules/notes"))).toBe(false);
    expect(existsSync(join(root, "modules/users"))).toBe(false);
    expect(existsSync(join(root, ".gen-module.lock"))).toBe(false);
  });

  it("should reuse existing registration when both entries already match", () => {
    const root = fixture();
    const schema =
      read(root, schemaPath) +
      'export { notes, notesRelations } from "@/modules/notes/db/schema";\n';
    const nav = read(root, navPath).replace(
      "];",
      '  { href: "/dashboard/notes", label: "Notes" },\n];',
    );
    writeFileSync(join(root, schemaPath), schema);
    writeFileSync(join(root, navPath), nav);
    expect(generateModule(root, "note")).not.toContain(schemaPath);
    expect(read(root, schemaPath)).toBe(schema);
    expect(read(root, navPath)).toBe(nav);
  });
});
