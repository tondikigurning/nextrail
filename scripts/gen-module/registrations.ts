import ts from "typescript";
import type { moduleNames } from "./names";

type Names = ReturnType<typeof moduleNames>;

export const e2eDatabasePath = "e2e/support/database.ts";

function parse(source: string, filename: string) {
  return ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true);
}

function lineEnding(source: string) {
  return source.includes("\r\n") ? "\r\n" : "\n";
}

export function registerSchema(source: string, names: Names) {
  const modulePath = `@/modules/${names.pluralKebab}/db/schema`;
  const pending = new Set([names.pluralCamel, `${names.pluralCamel}Relations`]);
  const expected = new Set(pending);
  for (const statement of parse(source, "schema.ts").statements) {
    if (!ts.isExportDeclaration(statement) || !statement.exportClause) continue;
    if (!ts.isNamedExports(statement.exportClause)) continue;
    const specifier = statement.moduleSpecifier;
    for (const { name, propertyName, isTypeOnly } of statement.exportClause
      .elements) {
      if (!expected.has(name.text)) continue;
      if (
        !specifier ||
        !ts.isStringLiteral(specifier) ||
        specifier.text !== modulePath ||
        (propertyName ?? name).text !== name.text ||
        statement.isTypeOnly ||
        isTypeOnly ||
        !pending.delete(name.text)
      ) {
        throw new Error(`Conflicting schema export: ${name.text}.`);
      }
    }
  }
  if (pending.size === 0) return source;
  const newline = lineEnding(source);
  const separator = source.endsWith("\n") ? "" : newline;
  return `${source}${separator}export { ${[...pending].join(", ")} } from "${modulePath}";${newline}`;
}

function stringProperty(entry: ts.ObjectLiteralExpression, key: string) {
  return entry.properties.find(
    (property): property is ts.PropertyAssignment =>
      ts.isPropertyAssignment(property) &&
      (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) &&
      property.name.text === key,
  )?.initializer;
}

export function readDashboardNav(source: string) {
  const file = parse(source, "dashboard-nav.ts");
  const registry = file.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => statement.declarationList.declarations)
    .find(
      ({ name }) => ts.isIdentifier(name) && name.text === "dashboardNav",
    )?.initializer;
  if (!registry || !ts.isArrayLiteralExpression(registry)) {
    throw new Error(
      "Expected dashboardNav to be an array in dashboard-nav.ts.",
    );
  }
  const entries = registry.elements.map((entry) => {
    if (!ts.isObjectLiteralExpression(entry)) {
      throw new Error("Expected object entries in dashboardNav.");
    }
    const entryHref = stringProperty(entry, "href");
    const label = stringProperty(entry, "label");
    if (
      !entryHref ||
      !ts.isStringLiteral(entryHref) ||
      !label ||
      !ts.isStringLiteral(label)
    ) {
      throw new Error(
        "Expected literal href and label values in dashboardNav.",
      );
    }
    return { href: entryHref.text, label: label.text };
  });
  return { file, registry, entries };
}

export function registerDashboardNav(source: string, names: Names) {
  const href = `/dashboard/${names.pluralKebab}`;
  const { file, registry, entries } = readDashboardNav(source);
  let found = false;
  for (const entry of entries) {
    if (entry.href !== href) continue;
    if (found || entry.label !== names.pluralTitle) {
      throw new Error(`Conflicting dashboard nav entry: ${href}.`);
    }
    found = true;
  }
  if (found) return source;
  const lastEntry = registry.elements.at(-1);
  const close = registry.getEnd() - 1;
  const newline = lineEnding(source);
  const comma = lastEntry && !registry.elements.hasTrailingComma ? "," : "";
  const afterEntry = lastEntry?.getEnd() ?? registry.getStart(file) + 1;
  const start = source.lastIndexOf("\n", close - 1) + 1;
  const entry = `  { href: "${href}", label: "${names.pluralTitle}" },${newline}`;
  if (start < afterEntry || source.slice(start, close).trim()) {
    throw new Error("Expected dashboardNav to close on its own line.");
  }
  return (
    source.slice(0, afterEntry) +
    comma +
    source.slice(afterEntry, start) +
    entry +
    source.slice(start)
  );
}

export function registerE2eDatabase(source: string, names: Names) {
  const anchor = "    // Insert generated module seed methods here.";
  if (source.split(anchor).length !== 2) {
    throw new Error(
      `Expected one seed method insertion point in ${e2eDatabasePath}.`,
    );
  }
  const method = `seed${names.singularPascal}`;
  const existingMethod = new RegExp(`^\\s*async ${method}\\s*\\(`, "m");
  if (existingMethod.test(source)) {
    throw new Error(`Conflicting e2e seed method: ${method}.`);
  }
  const table = `schema.${names.pluralCamel}`;
  const seedMethod = [
    `    // @gen-module-todo: review ${names.singularLabel} fixture fields.`,
    `    async ${method}(`,
    "      userId: string,",
    `      record: Omit<PgInsertValue<typeof ${table}>, "userId">,`,
    "    ) {",
    `      await seedRecord(${table}, { ...record, userId });`,
    "    },",
    anchor,
  ].join(lineEnding(source));
  return source.replace(anchor, seedMethod);
}
