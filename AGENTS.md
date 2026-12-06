# AGENTS.md

nextrail: agent-native Next.js fullstack starter. Read this first, then the docs.
Target stack and scope: `docs/PRD.md`. Rules: `docs/CODE_STANDARD.md`.

## Commands
- `pnpm dev`        Start dev server
- `pnpm build`      Production build
- `pnpm lint`       ESLint
- `pnpm typecheck`  TypeScript check
- `pnpm test`       Unit tests (Vitest)
- `pnpm test:integration` Integration tests against PostgreSQL
- `pnpm e2e`        Playwright end-to-end tests
- `pnpm verify`     lint + typecheck + test + check:env. Run before claiming done.
- `pnpm check:env` Check `.env.example` against the environment schemas
- `pnpm db:generate` Generate Drizzle migrations
- `pnpm db:migrate` Apply Drizzle migrations
- `pnpm db:seed` Run the seed script
- `pnpm gen:module <name> [--dry-run]` Scaffold an owner-scoped CRUD module with schema, actions, UI, dashboard routes and navigation, and unit tests. Run `pnpm db:generate` after customizing the schema.

## Structure
`app/` routing only · `modules/<domain>/` domain logic · `components/{ui,layout,shared}` ·
`lib/` infrastructure · `e2e/` Playwright. Details: `docs/CODE_STANDARD.md` section 4.

## Hard rules
1. Cross-module imports only through `modules/<domain>/index.ts` or `server.ts`; lint also restricts shared and database imports.
2. Follow the Action, Service, Drizzle layering; services return `Result` (review convention).
3. No default exports except Next.js required and config files, no `console.*`, and no direct `process.env` except `lib/env.ts` and config files (lint enforced).
4. File size limits per file type are enforced by lint; split files instead of raising limits.
5. Server Components by default; `"use client"` only on the smallest leaf (review convention).
6. Code, comments, errors, and docs are in English (review convention).
7. Validate environment variables in `lib/env.ts`; keep `.env.example` synchronized. Use `lib/logger.ts` for structured logging and never log secrets.
8. Use `publicAction` or `authedAction` from `lib/safe-action.ts` for actions; services return `Result`.

The two shared-to-module import exceptions are `lib/db/schema.ts` importing module database tables, and `lib/safe-action.ts` importing `modules/auth/server`.

`modules/tasks` is the reference implementation for module layering, ownership checks, UI, and tests.
The generated `components/ui/label.tsx` alone disables `jsx-a11y/label-has-associated-control`: it wraps Base UI's label and callers must associate labels with controls.

E2E tests use page objects in `e2e/pages/` (no selectors in specs), factories and isolated test data. Name tests `should ... when ...` and keep them independent. Failure screenshots, videos, traces, and reports go in gitignored `artifacts/`.

## Definition of done
`pnpm verify` passes and new behavior has tests. Update this file if commands or structure changed.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
