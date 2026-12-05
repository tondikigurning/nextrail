import { randomUUID } from "node:crypto";
import {
  closeSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { moduleNames } from "./names";
import {
  e2eDatabasePath,
  registerDashboardNav,
  registerE2eDatabase,
  registerSchema,
} from "./registrations";

const templatesPath = ".agents/skills/scaffold-module/assets/templates";
const schemaPath = "lib/db/schema.ts";
const navPath = "components/layout/dashboard-nav.ts";

function templatePaths(directory: string, prefix = ""): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = `${prefix}${entry.name}`;
    if (entry.isDirectory()) {
      return templatePaths(join(directory, entry.name), `${path}/`);
    }
    if (!entry.isFile() || !path.endsWith(".tpl")) {
      throw new Error(`Expected a template file: ${path}.`);
    }
    return [path];
  });
}

function removeCreatedDirectory(root: string, path: string) {
  const offset = relative(root, path);
  if (
    !offset ||
    isAbsolute(offset) ||
    offset === ".." ||
    offset.startsWith(`..${sep}`)
  ) {
    throw new Error(
      `Cannot remove generated directory outside the repo: ${path}.`,
    );
  }
  rmSync(path, { recursive: true, force: true });
}

function replaceFile(path: string, content: string) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temporary, content, {
      flag: "wx",
      mode: lstatSync(path).mode,
    });
    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
}

function planModule(root: string, input: string) {
  const names = moduleNames(input);
  const modulePath = `modules/${names.pluralKebab}`;
  const routesPath = `app/dashboard/${names.pluralKebab}`;
  const e2ePaths = new Set([
    `e2e/${names.pluralKebab}.spec.ts`,
    `e2e/pages/${names.pluralKebab}-page.ts`,
    `e2e/factories/${names.singularKebab}.ts`,
  ]);
  const conflicts = new Set([
    modulePath,
    `modules/${input}`,
    `modules/${names.singularKebab}`,
    routesPath,
    ...e2ePaths,
  ]);
  for (const path of conflicts) {
    if (lstatSync(join(root, path), { throwIfNoEntry: false })) {
      throw new Error(`Already exists: ${path}. No files were changed.`);
    }
  }
  const templates = join(root, templatesPath);
  const tokens = new Map(Object.entries(names));
  function render(text: string) {
    return text.replaceAll(/\{\{([a-z][a-zA-Z]*)\}\}/g, (_, key: string) => {
      const value = tokens.get(key);
      if (value === undefined)
        throw new Error(`Unknown template token: ${key}.`);
      return value;
    });
  }
  const paths = templatePaths(templates).sort();
  if (!paths.length) throw new Error("No module templates found.");
  const files = new Map<string, string>();
  for (const template of paths) {
    const path = render(template.slice(0, -".tpl".length));
    if (
      files.has(path) ||
      (!e2ePaths.has(path) &&
        ![modulePath, routesPath].some((dir) => path.startsWith(`${dir}/`)))
    ) {
      throw new Error(`Unexpected template output path: ${path}.`);
    }
    files.set(
      path,
      render(readFileSync(join(templates, template), "utf8")).replaceAll(
        "\r\n",
        "\n",
      ),
    );
  }
  for (const path of e2ePaths) {
    if (!files.has(path)) throw new Error(`Missing e2e template: ${path}.`);
  }

  const registrations = [
    { path: schemaPath, update: registerSchema },
    { path: navPath, update: registerDashboardNav },
    { path: e2eDatabasePath, update: registerE2eDatabase },
  ].flatMap(({ path, update }) => {
    const original = readFileSync(join(root, path), "utf8");
    const updated = update(original, names);
    return updated === original ? [] : [{ path, original, updated }];
  });
  return { roots: [modulePath, routesPath], files, registrations };
}

function applyPlan(
  root: string,
  { roots, files, registrations }: ReturnType<typeof planModule>,
) {
  const undo: (() => void)[] = [];
  try {
    for (const dir of roots) {
      const path = join(root, dir);
      mkdirSync(path);
      undo.push(() => removeCreatedDirectory(root, path));
    }
    for (const [relativePath, content] of files) {
      const path = join(root, relativePath);
      if (!relativePath.startsWith("e2e/")) {
        mkdirSync(dirname(path), { recursive: true });
      }
      const file = openSync(path, "wx");
      undo.push(() => unlinkSync(path));
      try {
        writeFileSync(file, content);
      } finally {
        closeSync(file);
      }
    }
    for (const { path, original, updated } of registrations) {
      const absolutePath = join(root, path);
      replaceFile(absolutePath, updated);
      undo.push(() => replaceFile(absolutePath, original));
    }
  } catch (error) {
    const failures = [error];
    for (const revert of undo.reverse()) {
      try {
        revert();
      } catch (failure) {
        failures.push(failure);
      }
    }
    if (failures.length > 1) {
      throw new Error(
        `Generation and rollback failed: ${failures.map(String).join("; ")}`,
      );
    }
    throw error;
  }
}

export function generateModule(
  directory: string,
  input: string,
  dryRun = false,
) {
  const root = resolve(directory);
  const lockPath = join(root, ".gen-module.lock");
  function run() {
    const plan = planModule(root, input);
    if (!dryRun) applyPlan(root, plan);
    return [
      ...plan.files.keys(),
      ...plan.registrations.map(({ path }) => path),
    ].sort();
  }
  if (dryRun) return run();

  let lock: number;
  try {
    lock = openSync(lockPath, "wx");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error(
        "Module generation is already locked by .gen-module.lock.",
      );
    }
    throw error;
  }
  try {
    return run();
  } finally {
    closeSync(lock);
    unlinkSync(lockPath);
  }
}
