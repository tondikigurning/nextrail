import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { Lexer, walkTokens } from "marked";

interface PackageManifest {
  scripts: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

const command =
  /(?:^|&&|\|\||[;|])[ \t]*(?:\$[ \t]+)?(?:[A-Z_]\w*=\S+[ \t]+)*pnpm(?:\.cmd)?[ \t]+(?:(run|exec)[ \t]+)?([\w@][\w:./@-]*)/gm;
const shell =
  /^(?:bash|sh|shell|zsh|shell-session|console|text|powershell|pwsh|ps1|cmd|bat)$/i;
const executablePackages = new Map([
  ["playwright", "@playwright/test"],
  ["playwright-cli", "@playwright/cli"],
]);

function unknownCommands(markdown: string, manifest: PackageManifest) {
  const dependencies = {
    ...manifest.dependencies,
    ...manifest.devDependencies,
  };
  const errors = new Set<string>();

  walkTokens(Lexer.lex(markdown), (token) => {
    if (token.type !== "codespan" && token.type !== "code") return;
    if (token.type === "code" && token.lang && !shell.test(token.lang)) return;

    for (const [, mode, name] of token.text.matchAll(command)) {
      if (!mode && name === "install") continue;
      if (mode === "exec") {
        const dependency = executablePackages.get(name);
        if (dependency && Object.hasOwn(dependencies, dependency)) continue;
      } else if (Object.hasOwn(manifest.scripts, name)) {
        continue;
      }
      errors.add(`pnpm ${mode ? `${mode} ` : ""}${name}`);
    }
  });

  return [...errors];
}

export function checkDocs(root: string) {
  const manifest: PackageManifest = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  );
  const docs = readdirSync(join(root, "docs"), {
    recursive: true,
    withFileTypes: true,
  }).flatMap((entry) =>
    entry.isFile() && entry.name.endsWith(".md")
      ? [relative(root, join(entry.parentPath, entry.name))]
      : [],
  );

  return ["README.md", "AGENTS.md", "CONTRIBUTING.md", ...docs.sort()].flatMap(
    (file) =>
      unknownCommands(readFileSync(join(root, file), "utf8"), manifest).map(
        (invocation) => `${file}: Unknown command \`${invocation}\``,
      ),
  );
}
