import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

async function ruleIds(code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map((message) => message.ruleId);
}

describe("repository lint guardrails", () => {
  it("allows only module database imports from the schema index", async () => {
    expect(
      await ruleIds(
        "export { x } from '@/modules/auth/db/schema';",
        "lib/db/schema.ts",
      ),
    ).not.toContain("local/boundaries");
    expect(
      await ruleIds(
        "export { x } from '@/modules/auth/server';",
        "lib/db/schema.ts",
      ),
    ).toContain("local/boundaries");
    expect(
      await ruleIds(
        "export { x } from '@/modules/auth/db/schema';",
        "lib/other.ts",
      ),
    ).toContain("local/boundaries");
  }, 30_000);
  it("allows only the auth server API from the safe action client", async () => {
    expect(
      await ruleIds(
        "import { x } from '@/modules/auth/server'; export { x };",
        "lib/safe-action.ts",
      ),
    ).not.toContain("local/boundaries");
    expect(
      await ruleIds(
        "import { x } from '@/modules/auth/db/schema'; export { x };",
        "lib/safe-action.ts",
      ),
    ).toContain("local/boundaries");
    expect(
      await ruleIds(
        "import { x } from '@/modules/other/server'; export { x };",
        "lib/safe-action.ts",
      ),
    ).toContain("local/boundaries");
  });
  it("restricts cross-module internals for aliases and relative paths", async () => {
    for (const source of [
      "@/modules/beta/services/private",
      "../../beta/services/private",
    ]) {
      expect(
        await ruleIds(
          `import { x } from '${source}'; export { x };`,
          "modules/alpha/actions/run.action.ts",
        ),
      ).toContain("local/boundaries");
    }
    for (const source of [
      "@/modules/beta",
      "@/modules/beta/server",
      "../services/private",
    ]) {
      expect(
        await ruleIds(
          `import { x } from '${source}'; export { x };`,
          "modules/alpha/actions/run.action.ts",
        ),
      ).not.toContain("local/boundaries");
    }
  }, 30_000);

  it("prevents shared code from importing a module and actions from importing db", async () => {
    expect(
      await ruleIds(
        "import { x } from '../modules/beta'; export { x };",
        "lib/example.ts",
      ),
    ).toContain("local/boundaries");
    expect(
      await ruleIds(
        "import { x } from '@/lib/db/client'; export { x };",
        "modules/alpha/actions/run.action.ts",
      ),
    ).toContain("local/boundaries");
    expect(
      await ruleIds(
        "import { x } from '@/lib/db'; export { x };",
        "modules/alpha/actions/run.action.ts",
      ),
    ).toContain("local/boundaries");
  });

  it("requires server-only as the first import", async () => {
    expect(
      await ruleIds("export const x = 1;", "modules/alpha/server.ts"),
    ).toContain("local/boundaries");
    expect(
      await ruleIds(
        "import 'server-only'; export const x = 1;",
        "modules/alpha/server.ts",
      ),
    ).not.toContain("local/boundaries");
  });

  it("enforces default exports, console, environment and accessibility rules", async () => {
    expect(
      await ruleIds(
        "export default function X() { return null; }",
        "components/shared/x.tsx",
      ),
    ).toContain("import/no-default-export");
    expect(
      await ruleIds(
        "export default function Page() { return null; }",
        "app/page.tsx",
      ),
    ).not.toContain("import/no-default-export");
    expect(await ruleIds("console.log('x');", "lib/example.ts")).toContain(
      "no-console",
    );
    expect(
      await ruleIds("export const x = process.env.X;", "lib/example.ts"),
    ).toContain("no-restricted-properties");
    expect(
      await ruleIds("export const x = process.env.X;", "lib/env.ts"),
    ).not.toContain("no-restricted-properties");
    expect(
      await ruleIds(
        "export const X = () => <img src='x' />;",
        "components/shared/x.tsx",
      ),
    ).toContain("jsx-a11y/alt-text");
  });

  it.each(["z.url()", "z.string().url()"])(
    "rejects %s in domain schemas",
    async (schema) => {
      expect(
        await ruleIds(
          `import { z } from 'zod'; export const schema = ${schema};`,
          "modules/alpha/schemas/link.schema.ts",
        ),
      ).toContain("no-restricted-syntax");
    },
  );

  it("allows the HTTP URL helper in domain schemas", async () => {
    expect(
      await ruleIds(
        "import { httpUrlSchema } from '@/lib/utils/http-url.util'; export const schema = httpUrlSchema;",
        "modules/alpha/schemas/link.schema.ts",
      ),
    ).toEqual([]);
  });

  it("allows generic URL validation in the environment schema", async () => {
    expect(
      await ruleIds(
        "import { z } from 'zod'; export const schema = z.url();",
        "lib/env.ts",
      ),
    ).toEqual([]);
  });

  it.each([
    ["modules/alpha/components/source.tsx", "<a href={url}>Source</a>"],
    ["app/source/page.tsx", "<a href={`/source/${id}`}>Source</a>"],
    ["app/source/page.jsx", "<a {...props}>Source</a>"],
  ])("restricts dynamic raw anchors in %s", async (filePath, anchor) => {
    const [result] = await eslint.lintText(`export const source = ${anchor};`, {
      filePath,
    });
    expect(result.messages).toContainEqual(
      expect.objectContaining({
        ruleId: "no-restricted-syntax",
        message: expect.stringContaining("@/components/shared/external-link"),
      }),
    );
  });

  it.each([
    '<a href="https://example.test">Source</a>',
    '<a href={"https://example.test"}>Source</a>',
    "<a href={`https://example.test`}>Source</a>",
    "<ExternalLink href={url}>Source</ExternalLink>",
    "<Link href={`/source/${id}`}>Source</Link>",
  ])("allows %s in application code", async (link) => {
    expect(
      await ruleIds(`export const source = ${link};`, "app/source/page.tsx"),
    ).not.toContain("no-restricted-syntax");
  });

  it("allows a dynamic anchor in the shared link component", async () => {
    expect(
      await ruleIds(
        "export const source = <a href={url}>Source</a>;",
        "components/shared/external-link.tsx",
      ),
    ).not.toContain("no-restricted-syntax");
  });

  it("applies file-specific limits before generic component limits", async () => {
    const code = Array.from(
      { length: 81 },
      (_, i) => `export const value${i} = ${i};`,
    ).join("\n");
    expect(await ruleIds(code, "app/page.tsx")).toContain("max-lines");
    expect(await ruleIds(code, "components/shared/x.tsx")).not.toContain(
      "max-lines",
    );
    expect(
      await ruleIds(code, "modules/alpha/actions/run.action.ts"),
    ).toContain("max-lines");
  });

  it.each([
    ["app/example/page.tsx", 80],
    ["app/example/layout.tsx", 80],
    ["app/example/route.ts", 80],
    ["modules/a/actions/create.action.ts", 60],
    ["modules/a/services/task.service.ts", 250],
    ["modules/a/schemas/task.schema.ts", 100],
    ["modules/a/db/table.ts", 150],
    ["components/shared/card.tsx", 200],
    ["modules/a/hooks/use-task.ts", 120],
    ["modules/a/task.store.ts", 120],
    ["lib/task.util.ts", 150],
    ["modules/a/__tests__/task.test.tsx", 400],
    ["e2e/task.spec.ts", 300],
  ])("sets the limit for %s to %i lines", async (filePath, max) => {
    const config = await eslint.calculateConfigForFile(filePath);
    expect(config.rules["max-lines"][1]).toMatchObject({
      max,
      skipBlankLines: true,
      skipComments: true,
    });
  });
});
