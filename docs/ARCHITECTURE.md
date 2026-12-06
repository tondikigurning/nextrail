# Architecture

nextrail uses the Next.js App Router with domain modules. The
[tasks module](../modules/tasks) is the reference for owner-scoped CRUD and
[auth](../modules/auth) handles sign-up, sign-in, and sessions.

## Structure and module APIs

| Layer                            | Responsibility                                                                    |
| -------------------------------- | --------------------------------------------------------------------------------- |
| `app/`                           | Compose pages and layouts, handle HTTP requests, and call module public APIs      |
| `modules/<domain>/`              | Own schemas, actions, services, database tables, and domain UI                    |
| `components/{ui,layout,shared}/` | Provide domain-agnostic primitives, dashboard layout, and shared behavior         |
| `lib/`                           | Provide environment validation, logging, database access, and safe-action clients |

Import another module through its `index.ts` for client-safe exports or its
`server.ts` for server-only exports. The latter starts with
`import "server-only"`. Shared infrastructure imports module internals at the
central schema index for Drizzle. The shared action client uses the public auth
server API to look up sessions. See the [code standard](CODE_STANDARD.md) for
the complete boundaries and lint exceptions.

## Reads and mutations

```mermaid
flowchart LR
    Route["Dashboard route"] --> Read["Server Component"]
    Query["TanStack Query"] --> Handler["GET /api/tasks"]
    Form["Task form or toggle"] --> Action["Server Action"]
    Action --> Validate["authedAction + Zod"]
    Read --> Service["Owner-scoped task service"]
    Handler --> Service
    Validate --> Service
    Service --> Drizzle["Drizzle"]
    Drizzle --> DB[("PostgreSQL")]
```

The dashboard renders session-dependent content behind Suspense boundaries.
A Server Component loads the initial task list and passes it to a client
component. TanStack Query supports task toggling with optimistic updates and
refetches from `GET /api/tasks`, which checks the session and returns a
private, uncached task list.

Task actions validate input with Zod, require an authenticated user through
`authedAction`, and pass the user's ID to the service. The service uses it in
ownership filters, returns a typed `Result` for expected failures, and accesses
PostgreSQL through Drizzle. Successful actions revalidate the affected
dashboard paths. Client forms reuse the input schema and keep submission
disabled until hydration.

## Authentication

Better Auth exposes its handlers under `/api/auth/*` and stores its records
through the Drizzle adapter. Email and password auth is enabled by default.
Google and GitHub OAuth each require their own pair of client credentials.

The auth module reads the session from request headers. The dashboard redirects
unauthenticated visitors to sign-in, the tasks API returns HTTP 401, and
authenticated actions receive the acting user through safe-action context.
Services enforce record ownership for each operation.

## Module scaffolding and completion

```mermaid
flowchart LR
    Generate["Generate the scaffold"] --> Customize["Implement domain fields, behavior, and tests"]
    Customize --> Gate["check:modules"]
    Gate --> Migrate["Generate, review, and apply the migration"]
    Migrate --> Verify["Run focused browser tests, verify, and build"]
```

`pnpm gen:module <name>` generates a CRUD module, dashboard routes, unit tests,
and a Playwright spec, page object, and factory. It registers the schema,
dashboard navigation, and browser test database helper. Use `--dry-run` to
preview file paths without writing them.

Resolve the generated `@gen-module-todo` markers and replace the reserved
scaffold fields before generating a migration. `pnpm check:modules` detects
leftover markers and placeholder fields and requires schema and service unit
tests and an e2e spec for dashboard modules registered in navigation. The gate
runs locally in `pnpm verify` and in CI. The
[scaffold-module skill](../.agents/skills/scaffold-module/SKILL.md) covers the
remaining implementation and review steps.

## Testing

| Layer                    | Coverage                                                                            |
| ------------------------ | ----------------------------------------------------------------------------------- |
| Vitest unit tests        | Schemas, service behavior with mocked database access, and guardrails               |
| Vitest integration tests | Real PostgreSQL queries and ownership behavior on a migrated database               |
| Playwright               | Authentication and task flows through the app, using page objects and isolated data |

CI runs lint, typecheck, unit and repository checks, PostgreSQL integration
tests, browser tests, and the production build. See the
[README testing instructions](../README.md#testing) for local setup.
