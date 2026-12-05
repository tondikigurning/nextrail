import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkSkills } from "./validation";

describe("skill validation", () => {
  let root: string;
  const skill = ".agents/skills/test-skill/SKILL.md";
  const reference = ".agents/skills/test-skill/references/standard.md";
  const valid =
    "---\nname: test-skill\ndescription: >-\n  Use when testing.\n---\n";

  function write(path: string, text: string) {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "nextrail-check-skills-"));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("should accept multiline YAML and resolve Markdown references when links are valid", () => {
    write(
      skill,
      `${valid}\n[Read the standard][standard]\n\n[standard]: references/standard.md\n`,
    );
    write(
      reference,
      "[Rules](../../../../docs/standard.md#1-layout--routing-1)\n\n`[sample](missing.md)`",
    );
    write(
      "docs/standard.md",
      "## 1. Layout → Routing\n\n## 1. Layout → Routing\n",
    );

    expect(checkSkills(root)).toEqual([]);
  });

  it.each([
    ["# No frontmatter", "Missing YAML frontmatter"],
    ["---\nname: [oops\n---", "Invalid YAML"],
    [valid.replace("test-skill", "wrong-name"), "matching the folder"],
    [valid.replace("Use when testing.", " "), "non-empty description"],
  ])(
    "should reject skill metadata when it is malformed or incomplete (%s)",
    (text, error) => {
      write(skill, text);

      expect(checkSkills(root).join("\n")).toContain(error);
    },
  );

  it("should report missing files and headings when references are broken", () => {
    write(skill, `${valid}\n[Read the standard](references/standard.md)\n`);
    write(
      reference,
      "[Missing file](missing.md)\n\n[Missing heading](#old-heading)",
    );

    expect(checkSkills(root)).toEqual([
      expect.stringContaining("Link target is missing: missing.md"),
      expect.stringContaining("Link heading is missing: #old-heading"),
    ]);
  });

  it("should report a missing entrypoint when a skill folder has only resources", () => {
    write(reference, "# Notes");

    expect(checkSkills(root)).toEqual([
      expect.stringContaining("Missing SKILL.md."),
    ]);
  });
});
