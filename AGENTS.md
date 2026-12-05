# AGENTS.md

nextrail: agent-native Next.js fullstack starter. Read this first, then the docs.
Target stack and scope: `docs/PRD.md`. Rules: `docs/CODE_STANDARD.md`.

## Commands
- `pnpm dev`        Start dev server
- `pnpm build`      Production build
- `pnpm lint`       ESLint
- `pnpm typecheck`  TypeScript check
- `pnpm test`       Unit tests (Vitest)
- `pnpm verify`     lint + typecheck + test. Run before claiming done.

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

## Definition of done
`pnpm verify` passes and new behavior has tests. Update this file if commands or structure changed.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
