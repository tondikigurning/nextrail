import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";
import jsxA11y from "eslint-plugin-jsx-a11y";
import { boundaries } from "./eslint/boundaries.mjs";

const limit = (max) => [
  "error",
  { max, skipBlankLines: true, skipComments: true },
];

const rawAnchor = "JSXOpeningElement[name.type='JSXIdentifier'][name.name='a']";
const externalLinkMessage =
  "Use ExternalLink from @/components/shared/external-link for dynamic external URLs, or next/link for internal routes.";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "artifacts/**",
    "next-env.d.ts",
  ]),
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    plugins: { local: { rules: { boundaries } } },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      "import/no-default-export": "error",
      "no-console": "error",
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message: "Use lib/env.ts for environment variables.",
        },
      ],
      "local/boundaries": "error",
    },
  },
  { files: ["**/*.tsx"], rules: { "max-lines": limit(200) } },
  {
    files: ["app/**/{page,layout}.tsx", "app/**/route.ts"],
    rules: { "max-lines": limit(80) },
  },
  { files: ["**/*.action.ts"], rules: { "max-lines": limit(60) } },
  { files: ["**/*.service.ts"], rules: { "max-lines": limit(250) } },
  { files: ["**/*.schema.ts"], rules: { "max-lines": limit(100) } },
  {
    files: ["{modules,app}/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            `${rawAnchor} > JSXAttribute[name.name='href'][value.type='JSXExpressionContainer']` +
            ":not([value.expression.type='Literal'][value.expression.value=type(string)])" +
            ":not([value.expression.type='TemplateLiteral'][value.expression.expressions.length=0])",
          message: externalLinkMessage,
        },
        {
          selector: `${rawAnchor} > JSXSpreadAttribute`,
          message: externalLinkMessage,
        },
      ],
    },
  },
  {
    files: ["modules/*/schemas/**/*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.type='MemberExpression'][callee.property.name='url']",
          message:
            "Use httpUrlSchema from @/lib/utils/http-url.util for user-supplied URLs.",
        },
      ],
    },
  },
  { files: ["modules/*/db/*.ts"], rules: { "max-lines": limit(150) } },
  {
    files: ["**/use-*.ts", "**/*.store.ts"],
    rules: { "max-lines": limit(120) },
  },
  { files: ["**/*.util.ts"], rules: { "max-lines": limit(150) } },
  { files: ["e2e/**/*.spec.ts"], rules: { "max-lines": limit(300) } },
  { files: ["**/*.test.{ts,tsx}"], rules: { "max-lines": limit(400) } },
  {
    // The generated Label wraps Base UI's label; callers associate it with controls.
    files: ["components/ui/label.tsx"],
    rules: { "jsx-a11y/label-has-associated-control": "off" },
  },
  {
    files: ["components/**/*.{ts,tsx,js,jsx}", "lib/**/*.{ts,tsx,js,jsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["@/modules/**"] }],
    },
  },
  {
    files: ["lib/db/schema.ts", "lib/safe-action.ts"],
    rules: { "no-restricted-imports": "off" },
  },
  {
    files: [
      "app/**/{page,layout,loading,error,not-found,route}.{ts,tsx}",
      "{middleware,proxy}.{ts,tsx}",
      "**/*.config.{js,mjs,cjs,ts,mts,cts}",
    ],
    rules: { "import/no-default-export": "off" },
  },
  {
    files: ["lib/env.ts", "**/*.config.{js,mjs,cjs,ts,mts,cts}"],
    rules: { "no-restricted-properties": "off" },
  },
]);
