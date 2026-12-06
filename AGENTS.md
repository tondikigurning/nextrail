# AGENTS.md

nextrail is an agent-native Next.js fullstack starter. Read this file first, then
use the skills that match your task. See [PRD](docs/PRD.md) for scope and
[Code Standard](docs/CODE_STANDARD.md) for repository conventions.

## Commands

- `pnpm dev` starts the development server.
- `pnpm build` builds the production app.
- `pnpm verify` runs the module check, lint, typecheck, unit tests, and the environment, skill, and documentation checks.
- `pnpm lint` runs ESLint.
- `pnpm typecheck` generates Next.js types and runs TypeScript checks.
- `pnpm test` runs Vitest unit tests.
- `pnpm test:integration` runs integration tests against PostgreSQL.
- `pnpm e2e` runs the Playwright end-to-end suite.
- `pnpm check:env` checks `.env.example` against the environment schemas.
- `pnpm check:skills` checks skill metadata and repository links.
- `pnpm check:modules` checks scaffold markers, placeholder fields, and required dashboard module tests.
- `pnpm check:docs` checks documented pnpm commands against `package.json`.
- `pnpm db:generate` generates Drizzle migrations.
- `pnpm db:migrate` applies Drizzle migrations.
- `pnpm db:seed` runs the seed script.
- `pnpm gen:module <name> [--dry-run]` scaffolds an owner-scoped CRUD module with unit tests and Playwright coverage.

## Task-to-skill map

| Task | Skill |
| --- | --- |
| Change application code, including data flow, caching, and component boundaries | [nextjs-best-practice](.agents/skills/nextjs-best-practice/SKILL.md) |
| Add a domain module with its own table, actions, and UI | [scaffold-module](.agents/skills/scaffold-module/SKILL.md) |
| Change or review schema, migrations, or seed data | [database-workflow](.agents/skills/database-workflow/SKILL.md) |
| Build or change pages or UI components | [ui-conventions](.agents/skills/ui-conventions/SKILL.md) |
| Explore the running app, maintain e2e specs, or capture browser evidence | [agentic-testing](.agents/skills/agentic-testing/SKILL.md) |
| Review changes or prepare a pull request | [code-review](.agents/skills/code-review/SKILL.md) |
| Audit auth, user input, caching, or performance-sensitive changes | [security-performance-audit](.agents/skills/security-performance-audit/SKILL.md) |
| Add or change a feature that accepts user input displayed in the UI or used in links | Also use [security-performance-audit](.agents/skills/security-performance-audit/SKILL.md) before finishing |

## Structure

Keep routing in `app/`, domain logic in `modules/<domain>/`, shared UI in
`components/{ui,layout,shared}/`, infrastructure in `lib/`, and Playwright
specs, page objects, and factories in `e2e/`. Follow `modules/tasks` for
module layering, ownership checks, UI, and tests.

## Hard rules

1. Import across modules only through the client-safe `index.ts` or server-only
   `server.ts`. Keep shared code domain-agnostic. The two shared-to-module
   exceptions are the table exports in `lib/db/schema.ts` and the
   `modules/auth/server` import in `lib/safe-action.ts`.
2. Keep actions thin and use `publicAction` or `authedAction`. Services enforce
   ownership, return `Result` for expected failures, and use Drizzle.
3. Use named exports except where Next.js or configuration files require a
   default export. Use `lib/logger.ts` for structured logging. Never use
   `console.*` or log secrets.
4. Validate environment variables in `lib/env.ts` and synchronize `.env.example`.
   Direct `process.env` access is limited to `lib/env.ts` and config files.
5. Split files to stay within ESLint size limits. Write code, comments, errors,
   and docs in English.
6. Default to Server Components and use `"use client"` on the smallest interactive
   leaf. Associate labels with their controls, including when using
   `components/ui/label.tsx`.
7. Keep e2e specs independent and use page objects for selectors and factories or
   the test seed for data. Name them `should ... when ...`. Save screenshots,
   video, traces, and reports in `artifacts/`.

## Definition of done

Run `pnpm verify` before ending the turn, even if an earlier check fails. List
each required command and its result in the final response. Include **INCOMPLETE**
and the reason if any required step fails, is blocked, or is skipped.
Work is complete when `pnpm verify` passes, new behavior has tests, and the
relevant skills are satisfied. Keep this file current when commands or structure
change. Never bypass git hooks (`--no-verify`); fix the underlying failure instead.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
