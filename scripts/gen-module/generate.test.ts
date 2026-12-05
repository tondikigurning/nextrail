import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { generateModule } from "./generate";
import { moduleNames } from "./names";
import { e2eDatabasePath } from "./registrations";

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
  mkdirSync(join(root, "e2e/factories"), { recursive: true });
  mkdirSync(join(root, "e2e/pages"));
  for (const path of [schemaPath, navPath, templatesPath, e2eDatabasePath]) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
  }
  cpSync(templatesPath, join(root, templatesPath), { recursive: true });
  writeFileSync(
    join(root, e2eDatabasePath),
    "export function testDatabase() {\n  return {\n    async seedTask() {},\n    // Insert generated module seed methods here.\n  };\n}\n",
  );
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
    const database = read(root, e2eDatabasePath);
    const paths = generateModule(root, "team-member", true);
    expect(paths).toEqual(paths.toSorted());
    expect(paths).toContain("app/dashboard/team-members/[id]/edit/page.tsx");
    expect(paths).toContain("modules/team-members/db/schema.ts");
    expect(paths).toEqual(
      expect.arrayContaining([
        "e2e/team-members.spec.ts",
        "e2e/pages/team-members-page.ts",
        "e2e/factories/team-member.ts",
      ]),
    );
    expect(paths.filter((path) => existsSync(join(root, path)))).toEqual([
      navPath,
      e2eDatabasePath,
      schemaPath,
    ]);
    expect(read(root, schemaPath)).toBe(schema);
    expect(read(root, navPath)).toBe(nav);
    expect(read(root, e2eDatabasePath)).toBe(database);
    expect(existsSync(join(root, ".gen-module.lock"))).toBe(false);
    expect(generateModule(root, "team-member")).toEqual(paths);
    expect(read(root, e2eDatabasePath)).toContain("async seedTeamMember(");
    expect(read(root, e2eDatabasePath)).toContain("async seedTask(");
  });

  it("should mark generated files when they contain domain-specific work", () => {
    const root = fixture();
    generateModule(root, "note");
    for (const path of [
      "modules/notes/db/schema.ts",
      "modules/notes/schemas/note.schema.ts",
      "modules/notes/services/note.service.ts",
      "modules/notes/components/note-detail.tsx",
      "modules/notes/components/note-form.tsx",
      "modules/notes/components/note-list.tsx",
      "modules/notes/__tests__/note.service.test.ts",
      "modules/notes/__tests__/note.schema.test.ts",
      "e2e/notes.spec.ts",
      "e2e/pages/notes-page.ts",
      "e2e/factories/note.ts",
      e2eDatabasePath,
    ]) {
      expect(read(root, path), path).toContain("@gen-module-todo:");
    }
  });

  it.each([
    "e2e/notes.spec.ts",
    "e2e/pages/notes-page.ts",
    "e2e/factories/note.ts",
  ])("should preserve existing files when %s conflicts", (path) => {
    const root = fixture();
    writeFileSync(join(root, path), "existing\n");
    expect(() => generateModule(root, "note")).toThrow(
      `Already exists: ${path}`,
    );
    expect(read(root, path)).toBe("existing\n");
    expect(existsSync(join(root, "modules/notes"))).toBe(false);
  });

  it("should roll back generated e2e files when a later write fails", () => {
    const root = fixture();
    const database = read(root, e2eDatabasePath);
    rmdirSync(join(root, "e2e/pages"));
    expect(() => generateModule(root, "note")).toThrow("ENOENT");
    expect(existsSync(join(root, "e2e/factories/note.ts"))).toBe(false);
    expect(existsSync(join(root, "e2e/notes.spec.ts"))).toBe(false);
    expect(existsSync(join(root, "modules/notes"))).toBe(false);
    expect(existsSync(join(root, "app/dashboard/notes"))).toBe(false);
    expect(read(root, e2eDatabasePath)).toBe(database);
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
