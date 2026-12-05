import path from "node:path";

const root = process.cwd();
const modulesRoot = path.join(root, "modules");

function relativeParts(base, target) {
  const relative = path.relative(base, target);
  if (
    !relative ||
    relative === ".." ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  )
    return [];
  return relative.split(path.sep);
}

function resolveImport(source, filename) {
  if (source.startsWith("@/")) return path.resolve(root, source.slice(2));
  if (source.startsWith("."))
    return path.resolve(path.dirname(filename), source);
  return null;
}

export const boundaries = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      boundary:
        "Import another module only through its index.ts or server.ts public API.",
      shared: "Shared components and lib must not import modules.",
      actionDb: "Actions must not access database internals directly.",
      serverOnly: 'A module server.ts must start with import "server-only".',
    },
  },
  create(context) {
    const filename = context.filename;
    const currentModule = relativeParts(modulesRoot, filename)[0];
    const inShared = ["components", "lib"].some(
      (dir) => relativeParts(path.join(root, dir), filename).length > 0,
    );
    const action = relativeParts(modulesRoot, filename).includes("actions");

    function check(node, source) {
      if (typeof source !== "string") return;
      const target = resolveImport(source, filename);
      if (
        action &&
        (source === "drizzle-orm" ||
          source.startsWith("drizzle-orm/") ||
          (target &&
            (target === path.join(root, "lib", "db") ||
              relativeParts(path.join(root, "lib", "db"), target).length ||
              relativeParts(modulesRoot, target)[1] === "db")))
      ) {
        context.report({ node, messageId: "actionDb" });
      }
      if (!target) return;
      const parts = relativeParts(modulesRoot, target);
      if (!parts.length) return;
      const schemaException =
        filename === path.join(root, "lib", "db", "schema.ts") &&
        parts[1] === "db" &&
        parts.length >= 3;
      const authException =
        filename === path.join(root, "lib", "safe-action.ts") &&
        parts[0] === "auth" &&
        parts.length === 2 &&
        /^(server)(\.[cm]?[jt]s)?$/.test(parts[1]);
      if (inShared && !schemaException && !authException)
        context.report({ node, messageId: "shared" });
      else if (
        !inShared &&
        parts[0] !== currentModule &&
        !(
          parts.length === 1 ||
          (parts.length === 2 &&
            /^(index|server)(\.[cm]?[jt]s)?$/.test(parts[1]))
        )
      ) {
        context.report({ node, messageId: "boundary" });
      }
    }

    return {
      Program(node) {
        const parts = relativeParts(modulesRoot, filename);
        if (
          parts.length === 2 &&
          parts[1] === "server.ts" &&
          !(
            node.body[0]?.type === "ImportDeclaration" &&
            node.body[0].source.value === "server-only" &&
            node.body[0].specifiers.length === 0
          )
        ) {
          context.report({ node, messageId: "serverOnly" });
        }
      },
      ImportDeclaration(node) {
        check(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node, node.source.value);
      },
      ExportAllDeclaration(node) {
        check(node, node.source.value);
      },
      ImportExpression(node) {
        if (node.source.type === "Literal") check(node, node.source.value);
      },
      CallExpression(node) {
        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "require" &&
          node.arguments[0]?.type === "Literal"
        )
          check(node, node.arguments[0].value);
      },
    };
  },
};
