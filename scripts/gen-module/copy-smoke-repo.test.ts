import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { copySmokeRepo } from "./copy-smoke-repo";

it("should retain templates and exclude Claude, secrets, and the smoke test", () => {
  const temp = mkdtempSync(join(tmpdir(), "nextrail-copy-test-"));
  try {
    const source = join(temp, "source");
    const destination = join(temp, "destination");
    const files = [
      ".agents/skills/template",
      ".claude/skills",
      ".env",
      ".env.example",
      "scripts/gen-module.smoke.test.ts",
    ];
    for (const file of files) {
      mkdirSync(join(source, file, ".."), { recursive: true });
      writeFileSync(join(source, file), file);
    }
    copySmokeRepo(source, destination, files);
    expect(readFileSync(join(destination, files[0]), "utf8")).toBe(files[0]);
    expect(existsSync(join(destination, ".env.example"))).toBe(true);
    for (const file of [files[1], files[2], files[4]])
      expect(existsSync(join(destination, file))).toBe(false);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

it("should skip a symlink to a directory when copying entries", (context) => {
  const temp = mkdtempSync(join(tmpdir(), "nextrail-copy-link-"));
  try {
    const source = join(temp, "source");
    const destination = join(temp, "destination");
    mkdirSync(join(source, "target"), { recursive: true });
    writeFileSync(join(source, "normal"), "copied");
    try {
      symlinkSync(join(source, "target"), join(source, "link"), "dir");
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code && ["EPERM", "EACCES", "ENOTSUP", "ENOSYS"].includes(code)) {
        context.skip(`Cannot create directory symlink: ${code}`);
      }
      throw error;
    }
    copySmokeRepo(source, destination, ["link", "normal"]);
    expect(existsSync(join(destination, "link"))).toBe(false);
    expect(readFileSync(join(destination, "normal"), "utf8")).toBe("copied");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
