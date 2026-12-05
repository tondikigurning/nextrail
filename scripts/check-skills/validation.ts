import { existsSync, readdirSync, readFileSync } from "node:fs";
import {
  dirname,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import GithubSlugger from "github-slugger";
import { Lexer, Parser, TextRenderer, walkTokens } from "marked";
import { isMap, parseDocument } from "yaml";

const frontmatter = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m;
const skillName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function checkMetadata(yaml: string, folder: string): string[] {
  const document = parseDocument(yaml);
  if (document.errors.length > 0)
    return document.errors.map(
      (error) => `Invalid YAML: ${error.message.trim()}`,
    );
  if (!isMap(document.contents)) return ["Frontmatter must be a YAML mapping."];

  const name: unknown = document.contents.get("name");
  const description: unknown = document.contents.get("description");
  const errors: string[] = [];
  if (name !== folder || !skillName.test(folder) || folder.length > 64)
    errors.push(`Expected a valid skill name matching the folder "${folder}".`);
  if (typeof description !== "string" || description.trim() === "")
    errors.push("Expected a non-empty description.");
  return errors;
}

function hasHeading(path: string, fragment: string): boolean {
  const slugger = new GithubSlugger();
  const parser = new Parser();
  const renderer = new TextRenderer();
  let found = false;
  walkTokens(Lexer.lex(readFileSync(path, "utf8")), (token) => {
    if (token.type === "heading" && token.tokens) {
      const heading = parser.parseInline(token.tokens, renderer);
      if (slugger.slug(heading) === fragment) found = true;
    }
  });
  return found;
}

function linkError(
  root: string,
  source: string,
  href: string,
): string | undefined {
  // Remote links are independent of repository verification.
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return;

  const [path, fragment] = href.split("#", 2);
  try {
    const target = path
      ? path.startsWith("/")
        ? resolve(root, decodeURIComponent(path.slice(1)))
        : resolve(dirname(source), decodeURIComponent(path))
      : source;
    const offset = relative(root, target);
    if (isAbsolute(offset) || offset === ".." || offset.startsWith(`..${sep}`))
      return `Link points outside the repository: ${href}`;
    if (!existsSync(target)) return `Link target is missing: ${href}`;
    if (
      fragment &&
      extname(target).toLowerCase() === ".md" &&
      !hasHeading(target, decodeURIComponent(fragment))
    )
      return `Link heading is missing: ${href}`;
  } catch (error) {
    if (error instanceof URIError) return `Invalid URL encoding: ${href}`;
    throw error;
  }
}

function checkLinks(root: string, source: string, markdown: string): string[] {
  const errors: string[] = [];
  walkTokens(Lexer.lex(markdown), (token) => {
    if (token.type === "link" || token.type === "image") {
      const error = linkError(root, source, token.href);
      if (error) errors.push(error);
    }
  });
  return errors;
}

export function checkSkills(root: string): string[] {
  const skills = join(root, ".agents", "skills");
  const errors: string[] = [];
  function report(path: string, messages: string[]) {
    errors.push(
      ...messages.map((message) => `${relative(root, path)}: ${message}`),
    );
  }

  for (const entry of readdirSync(skills, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const directory = join(skills, entry.name);
    const path = join(directory, "SKILL.md");
    if (!existsSync(path)) {
      report(path, ["Missing SKILL.md."]);
      continue;
    }
    const markdown = readFileSync(path, "utf8");
    const match = frontmatter.exec(markdown);
    if (match?.index === 0) {
      report(path, checkMetadata(match[1], entry.name));
      report(path, checkLinks(root, path, markdown.slice(match[0].length)));
    } else {
      report(path, ["Missing YAML frontmatter at the start of the file."]);
    }

    const references = join(directory, "references");
    if (!existsSync(references)) continue;
    for (const reference of readdirSync(references, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (
        !reference.isFile() ||
        extname(reference.name).toLowerCase() !== ".md"
      )
        continue;
      const path = join(reference.parentPath, reference.name);
      report(path, checkLinks(root, path, readFileSync(path, "utf8")));
    }
  }
  return errors;
}
