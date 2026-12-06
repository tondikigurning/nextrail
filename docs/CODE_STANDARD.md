# Code Standard

This document is the source of truth for how code is structured and written in this repository. Humans and AI agents must follow it. Rules marked **[enforced]** are checked by tooling (ESLint, TypeScript, CI) and fail the build when violated. Rules marked **[convention]** are checked in code review and by the agent skills in `.agents/skills/`.

> Status: draft v0.2. Remaining undecided items are listed in [Open Items](#16-open-items).

---

## 1. Principles

1. **One obvious way.** The stack is opinionated. Do not add alternative libraries for something the starter already covers.
2. **Thin edges, fat core.** Routing files, actions, and components stay thin. Business logic lives in services.
3. **Explicit boundaries.** Modules talk to each other only through their public API.
4. **Server first.** Default to Server Components and Server Actions. Use client code only when interactivity requires it.
5. **Machine-checkable.** If a rule can be enforced by a linter or the compiler, it must be.

## 2. Language and Language Policy

- TypeScript in `strict` mode. No `any` without a justified `// eslint-disable-next-line` comment. **[enforced]**
- All code, identifiers, comments, error messages, commit messages, and documentation are written in **English**. **[convention]**
- No default exports, except files that Next.js requires (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts`, `middleware.ts`/`proxy.ts`, `*.config.ts`). **[enforced]**

## 3. Tech Stack and Version Policy

| Concern            | Choice                                                       |
| ------------------ | ------------------------------------------------------------ |
| Framework          | Next.js **16.4.5** (App Router)                              |
| Package manager    | pnpm                                                         |
| Database / ORM     | PostgreSQL + Drizzle ORM                                     |
| Auth               | Better Auth (self-hosted in this repo)                       |
| Client-server      | Server Actions (mutations) + Route Handlers (GET / external) |
| Action wrapper     | next-safe-action                                             |
| UI                 | shadcn/ui + Tailwind CSS                                     |
| Client state       | Zustand (UI state only)                                      |
| Server state       | TanStack Query (interactive needs only)                      |
| Forms / validation | React Hook Form + Zod                                        |
| Testing            | Vitest (unit, integration) + Playwright (e2e)                |
| Lint / format      | ESLint + Prettier                                            |
| Logging            | pino (structured logging)                                    |
| Env validation     | Zod (`lib/env.ts`)                                           |
| Deployment target  | Vercel (Docker + GitHub Actions CI/CD also provided)         |

Version rules:

- Core dependencies are **pinned to exact versions** (no `^` or `~`). **[enforced]** via `.npmrc` (`save-exact=true`).
- Renovate or Dependabot opens update PRs **weekly**. Upgrades happen only through those PRs, never ad hoc.
- Next.js runs with `cacheComponents` enabled (`use cache` + Partial Prerendering) and the **React Compiler** enabled.

## 4. Project Structure

Hybrid structure: `app/` is routing only; all domain logic lives in `modules/`.

```
.
├── app/                      # Routing only: pages, layouts, route handlers
├── modules/
│   └── <domain>/
│       ├── index.ts          # Client-safe public API
│       ├── server.ts         # Server-only public API
│       ├── actions/          # Server Actions (thin)
│       ├── services/         # Business logic
│       ├── schemas/          # Zod schemas (input validation)
│       ├── db/               # Drizzle table definitions for this domain
│       ├── components/       # Domain-specific React components
│       ├── hooks/            # Domain-specific hooks
│       └── __tests__/
├── components/
│   ├── ui/                   # shadcn/ui primitives
│   ├── layout/               # App shell, navigation, page scaffolding
│   └── shared/               # Cross-domain composite components
├── lib/                      # Cross-cutting infrastructure
│   ├── env.ts                # Validated environment variables
│   ├── logger.ts             # pino logger
│   ├── safe-action.ts        # next-safe-action clients
│   ├── db/                   # Drizzle client + schema index
│   └── utils/                # Cross-module pure utils
├── docs/
├── e2e/                      # Playwright specs, pages/ (Page Objects), factories/
└── .agents/skills/           # Agent skills
```

Rules:

- `app/` files contain no business logic. They compose components and call module public APIs. **[convention]**
- A module never imports another module's internals. Cross-module imports go **only** through `modules/<domain>/index.ts` or `modules/<domain>/server.ts`. **[enforced]** (ESLint `no-restricted-imports` / boundaries rule)
- `components/` (top level) must not import from `modules/`. Shared UI stays domain-agnostic. **[enforced]**
- `lib/` must not import from `modules/`. **[enforced]**

## 5. Module Public API

Each module exposes exactly two entry points:

| File        | Contains                                                          | Importable from  |
| ----------- | ----------------------------------------------------------------- | ---------------- |
| `index.ts`  | Client-safe exports: types, Zod schemas, client components, hooks | Anywhere         |
| `server.ts` | Server-only exports: services, actions, queries                   | Server code only |

- `server.ts` starts with `import "server-only"`. **[enforced]**
- Client code must never import `server.ts`. **[enforced]** (guaranteed by `server-only`)
- Do not re-export everything blindly. Export only what other modules actually need. **[convention]**

## 6. Layering: Action → Service → Drizzle

Inside a module, calls flow in one direction:

```
Action  →  Service  →  Drizzle (db)
```

- **Action**: thin. Authentication check, input validation, calls one service, returns the result. No business rules, no direct DB access.
- **Service**: all business logic, authorization (ownership/permission checks), and database access through Drizzle.
- **Drizzle**: only services (and read queries called from Server Components via `server.ts`) touch the `db` client.
- Actions never call Drizzle directly. Components never call services directly except Server Components that read data through `server.ts`. **[enforced]** where possible via import restrictions.

### 6.1 Actions

- Built with **next-safe-action**. Use the shared `authedAction` / `publicAction` clients from `lib/safe-action.ts`; do not hand-write session, validation, or `try/catch` boilerplate. **[convention]**
- The action client handles: session retrieval, Zod input validation, and unexpected-error catching.
- **Login check lives in the action** (via the authed client). **Ownership and permission checks live in the service.**
- An action file exports one action per file, named `<verb><Noun>Action` (for example `createPostAction`). **[convention]**
- Actions return the service `Result` as-is. The client reads it from `data` and checks `data.ok`.

```ts
// modules/post/actions/create-post.action.ts
export const createPostAction = authedAction
  .inputSchema(createPostSchema)
  .action(async ({ parsedInput, ctx }) =>
    postService.create(ctx.user.id, parsedInput),
  );
```

### 6.2 Services

- Services return a **`Result`**, never throw for expected business errors (not found, forbidden, conflict, validation of business rules). **[convention]**
- Throw only for truly unexpected failures (bugs, infrastructure down); the action client catches and reports them.
- Services receive the acting user's id (or a typed actor) explicitly; they never read the session themselves.
- Every service that touches user-owned data performs the ownership/permission check itself.

```ts
type Result<T, E extends string = string> =
  { ok: true; data: T } | { ok: false; error: E; message?: string };
```

### 6.3 Schemas (Zod)

- One schema file per input shape, named `<name>.schema.ts`; infer the TypeScript type from the schema (`z.infer`).
- The same schema is used for the form (React Hook Form resolver) and the action input. Never duplicate validation rules.
- Schemas live in `schemas/` and are exported from `index.ts` (client-safe).
- Validate user-entered URLs with `httpUrlSchema` from `@/lib/utils/http-url.util` in the schema shared by the form and server action. It accepts only absolute HTTP and HTTPS URLs and rejects other schemes such as `javascript:` and `data:`. **[convention]** Generic `.url()` calls are blocked in domain schemas. **[enforced]**

## 7. Reading Data

- **Default: Server Components** read data by calling query functions exported from `server.ts`.
- **TanStack Query only for interactive needs** (polling, infinite scroll, optimistic updates, client-driven filtering). Its data comes from Route Handlers (`GET`).
- **Route Handlers** are used for: client-side reads for TanStack Query, webhooks, and external/public APIs. Mutations from our own UI use Server Actions.
- Use `use cache` with explicit `cacheTag` / `cacheLife` for cacheable reads; invalidate with `revalidateTag` / `updateTag` from actions. **[convention]**
- Dynamic or user-specific content must sit inside `<Suspense>` boundaries (required by `cacheComponents`). **[enforced]** by Next.js build.

## 8. React Components

- Server Component by default. Add `"use client"` only to the smallest leaf that needs state, effects, or browser APIs. **[convention]**
- Named exports only (see [Language](#2-language-and-language-policy)). **[enforced]**
- Props are typed with an explicit `interface`/`type` named `<Component>Props`. **[convention]**
- Styling: Tailwind utility classes. Compose conditional classes with `cn()`. Variants via `cva` where a component has more than one visual variant. **[convention]**
- Accessibility: `eslint-plugin-jsx-a11y` at **error** level. **[enforced]**
- Use only validated HTTP or HTTPS URLs as link destinations when the URL comes from user input. Render those links with `rel="noopener noreferrer"` and assert the rendered `href` and `rel` in feature tests. **[convention]**
- Do not use `useMemo` / `useCallback` / `React.memo` for performance; the React Compiler handles it. Use them only when semantically required (stable identity for an external API) and add a comment. **[convention]**
- Where components live: domain-specific in `modules/<domain>/components/`; primitives in `components/ui/`; layout in `components/layout/`; cross-domain composites in `components/shared/`.

## 9. Database (Drizzle)

- Primary keys default to **UUID v7** (time-ordered). **[convention]**
- Table definitions live in `modules/<domain>/db/`; the central schema index in `lib/db/schema.ts` re-exports them for Drizzle Kit.
- All schema changes go through generated migrations (`drizzle-kit generate` → `migrate`). Never edit the database by hand or edit an already-applied migration. **[convention]**
- **Naming:** tables are **plural** `snake_case` (`posts`, `user_sessions`). Columns are `snake_case` in the database (Drizzle `casing: "snake_case"`) and `camelCase` in TypeScript. **[convention]**
- **Timestamps:** every table has `createdAt` and `updatedAt` (timestamptz, `updatedAt` refreshed on update). **[convention]**
- **Deletes:** hard delete by default. Add `deletedAt` (soft delete) only when a domain needs it, and document why in the table file. **[convention]**
- **Foreign keys:** every FK declares an explicit `onDelete` behavior (`cascade`, `restrict`, or `set null`); never rely on the default. **[convention]**
- **Indexes:** index every FK column and every column used in frequent filters or sorts. **[convention]**
- **Relations:** define Drizzle `relations()` per module, next to the tables they describe. **[convention]**

## 10. File Types and Size Limits

File size limits are enforced with ESLint `max-lines` (blank lines and comments excluded). The build and CI **fail** when a limit is exceeded. **[enforced]**

| File type                | Pattern                         | Max lines (proposed) |
| ------------------------ | ------------------------------- | -------------------- |
| Route page / layout      | `app/**/page.tsx`, `layout.tsx` | 80                   |
| Route handler            | `app/**/route.ts`               | 80                   |
| Action                   | `*.action.ts`                   | 60                   |
| Service                  | `*.service.ts`                  | 250                  |
| Zod schema               | `*.schema.ts`                   | 100                  |
| Drizzle table definition | `modules/*/db/*.ts`             | 150                  |
| React component          | `*.tsx` (non-route)             | 200                  |
| Hook                     | `use-*.ts`                      | 120                  |
| Store (Zustand)          | `*.store.ts`                    | 120                  |
| Util                     | `*.util.ts`                     | 150                  |
| Unit / integration test  | `*.test.ts(x)`                  | 400                  |
| E2E spec                 | `e2e/**/*.spec.ts`              | 300                  |

> The numbers above are **proposed** and must be confirmed. When a file hits its limit, split it; do not raise the limit.

## 11. Naming

- Files and folders: `kebab-case`.
- Suffix by role: `.action.ts`, `.service.ts`, `.schema.ts`, `.store.ts`, `.util.ts`, `.test.ts`.
- React components: `PascalCase` identifiers, `kebab-case` filenames (`post-card.tsx` exports `PostCard`).
- Hooks: `useXxx` identifiers in `use-xxx.ts` files.
- Constants: `SCREAMING_SNAKE_CASE` only for true module-level constants.

## 12. Testing

| Level       | Tool       | Scope                           | Database                                            |
| ----------- | ---------- | ------------------------------- | --------------------------------------------------- |
| Unit        | Vitest     | Services, utils, schemas, hooks | DB is **mocked**                                    |
| Integration | Vitest     | Services against real behavior  | **Real PostgreSQL** (Docker / CI service container) |
| E2E         | Playwright | Critical user flows             | Real stack                                          |

- Every new service ships with unit tests; services with non-trivial queries also get an integration test.
- Tests are colocated in `modules/<domain>/__tests__/`; e2e specs live in `e2e/`.
- **E2E conventions:**
  - Page Object Model: page objects live in `e2e/pages/`; specs never use raw selectors directly.
  - One spec file per main user flow (for example auth, create task, edit task).
  - Test data comes from factories in `e2e/factories/` and a dedicated test seed, never from manual or shared state.
  - Test names are descriptive: `should <expected behavior> when <condition>`.
  - Every test is **independent**: it creates its own data and does not depend on test order.
- Agentic testing (explore → scenarios → run Playwright → screenshot/video evidence) is described in the agentic-testing skill.

## 13. Hooks, Stores, and Utils

### 13.1 Hooks

- Create a hook only for **reusable client logic** (used by at least two components) or logic complex enough to deserve isolation. Do not extract a hook for trivial single-use state. **[convention]**
- Files are `use-*.ts`, exporting a function named `useXxx`. **[enforced]** (naming/lint rule)
- Hooks do **not** fetch data directly. Client data fetching goes through TanStack Query. **[convention]**
- Domain hooks live in `modules/<domain>/hooks/`; truly shared hooks live in `components/shared/` or `lib/`.

### 13.2 Stores (Zustand)

- Zustand holds **UI / client-global state only** (for example sidebar state, theme, multi-step wizard progress). **[convention]**
- A store **must not** hold server data. Server data lives in the database, Server Components, or TanStack Query cache. **[convention]**
- One store per concern, in `*.store.ts` files. **[convention]**

### 13.3 Utils

- Utils are **pure**: no I/O, no side effects, no database or session access. Logic that needs the database or session belongs in a service. **[convention]**
- Files are `*.util.ts`. Module-specific utils live in the module; cross-module utils live in `lib/utils/`. **[convention]**
- Every util has a unit test.

## 14. Error Handling and Logging

- **Business errors** (not found, forbidden, conflict, rule violations) are returned as a typed `Result` error code from the service. Never thrown. **[convention]**
- **Unexpected errors** are caught by the next-safe-action client, logged with the structured logger (**pino**, from `lib/logger.ts`), and returned to the client as a **generic message** (no internals leaked). **[convention]**
- Use `error.tsx` boundaries for rendering failures; `not-found.tsx` for missing resources.
- Never log secrets, tokens, passwords, or full request bodies. Log with structured fields (for example `logger.error({ err, userId, action }, "message")`). **[convention]**
- `console.*` is not allowed in application code. **[enforced]** (ESLint `no-console`)

## 15. Environment Variables

- All environment variables are declared and validated in **`lib/env.ts`** with Zod, using separate **server** and **client** schemas. The app fails fast at startup with clear messages when a variable is missing or invalid. **[enforced]**
- Direct `process.env` access outside `lib/env.ts` (and config files that run before the app) is forbidden. **[enforced]** (ESLint `no-restricted-properties`)
- `.env.example` must always list every variable in `lib/env.ts`. **[enforced]** in CI (check script)
- Client-exposed variables use the `NEXT_PUBLIC_` prefix and are declared only in the client schema.

## 16. Open Items

Still to be decided:

- [ ] Confirm the proposed max-line numbers in section 10
- [ ] Commit and PR conventions (the git workflow skill was intentionally not included)
- [ ] Rate limiting and security headers baseline (candidate for the security audit skill)

## 17. Enforcement Summary

| Mechanism                                       | What it enforces                              |
| ----------------------------------------------- | --------------------------------------------- |
| TypeScript `strict`                             | Type safety                                   |
| ESLint `max-lines`                              | File size per file type                       |
| ESLint `no-restricted-imports` / boundaries     | Module boundaries, layering, public API only  |
| ESLint `import/no-default-export`               | Named exports only                            |
| ESLint `jsx-a11y` (error)                       | Accessibility                                 |
| ESLint `no-console`, `no-restricted-properties` | No `console.*`, no direct `process.env`       |
| `server-only` package                           | Server/client separation                      |
| `lib/env.ts` (Zod)                              | Validated environment, fail fast              |
| CI env-sync check                               | `.env.example` matches `lib/env.ts`           |
| `.npmrc` `save-exact`                           | Pinned dependency versions                    |
| Renovate / Dependabot                           | Weekly controlled updates                     |
| CI (GitHub Actions)                             | Lint, typecheck, unit/integration, e2e, build |
