# nextrail

**The agent-native Next.js starter**

A full-stack starter for developers and AI coding agents. It includes a working
authentication flow, an owner-scoped tasks module, and repository rules that make
new features follow the same structure.

[![CI](https://github.com/tondikigurning/nextrail/actions/workflows/ci.yml/badge.svg)](https://github.com/tondikigurning/nextrail/actions/workflows/ci.yml)

## What's included

- Email and password sign-up and sign-in, optional Google and GitHub OAuth, and a
  protected dashboard with light and dark themes.
- A tasks reference module with create, read, update, delete, and completion
  toggling, backed by PostgreSQL with ownership checks.
- Docker Compose for the local database, Drizzle migrations and demo seed data,
  and a standalone production Docker image.
- Module scaffolding and agent skills, ESLint guardrails, a Husky pre-commit
  hook, and GitHub Actions checks.

## Stack

| Area                         | Tools                                                            |
| ---------------------------- | ---------------------------------------------------------------- |
| Framework                    | Next.js 16 App Router, React 19, TypeScript                      |
| Database                     | PostgreSQL 17, Drizzle ORM and Drizzle Kit                       |
| Authentication and mutations | Better Auth, next-safe-action                                    |
| UI                           | shadcn/ui on Base UI, Tailwind CSS                               |
| Forms and validation         | React Hook Form, Zod                                             |
| Client state                 | TanStack Query for interactive server data, Zustand for UI state |
| Logging                      | Pino                                                             |
| Tooling                      | pnpm, ESLint, Prettier, Vitest, Playwright, GitHub Actions       |

## Quick start

Install Git, Node.js 24, pnpm 12.18.0, and Docker with Compose. Start the
Docker engine. The shell examples use Bash, including Git Bash on Windows.

```bash
git clone https://github.com/tondikigurning/nextrail.git
cd nextrail
pnpm install --frozen-lockfile
cp .env.example .env
```

Generate a local value for `BETTER_AUTH_SECRET` with
`node -p "require('node:crypto').randomBytes(32).toString('hex')"` and paste it in
`.env`. Set `DEMO_SEED_EMAIL=demo@example.test` and
`DEMO_SEED_PASSWORD=local-demo-password` for the local demo account. Keep the
existing database and auth URLs for the default ports. The OAuth credentials are
optional.

```bash
docker compose up --wait db
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open [the sign-in page](http://localhost:3000/sign-in) and use the seed
credentials. The Tasks page should show **Explore the dashboard** and
**Create your first task**. Re-running the seed preserves existing task edits
and account passwords.

## Scripts

| Command                              | Purpose                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| `pnpm dev`                           | Start the development server                                                         |
| `pnpm build`                         | Build the production app and standalone output                                       |
| `pnpm start`                         | Run the underlying Next.js production start command                                  |
| `pnpm lint`                          | Run ESLint                                                                           |
| `pnpm typecheck`                     | Generate Next.js types and check TypeScript                                          |
| `pnpm test`                          | Run Vitest unit tests                                                                |
| `pnpm test:integration`              | Run Vitest integration tests against PostgreSQL                                      |
| `pnpm e2e`                           | Run Playwright browser tests                                                         |
| `pnpm verify`                        | Check modules, run lint, typecheck, and unit tests, then check env, skills, and docs |
| `pnpm check:env`                     | Compare `.env.example` with the environment schemas                                  |
| `pnpm check:skills`                  | Validate skill metadata and local references                                         |
| `pnpm check:modules`                 | Check scaffold markers, placeholder fields, and required dashboard module tests      |
| `pnpm check:docs`                    | Validate documented pnpm commands                                                    |
| `pnpm db:generate`                   | Generate Drizzle migrations                                                          |
| `pnpm db:migrate`                    | Apply Drizzle migrations                                                             |
| `pnpm db:seed`                       | Seed the local demo account and tasks                                                |
| `pnpm gen:module <name> [--dry-run]` | Generate or preview an owner-scoped CRUD module                                      |
| `pnpm prepare`                       | Set up Husky hooks, normally during install                                          |

## Testing

Unit tests run without a database. For integration and browser tests, use a
disposable PostgreSQL database. With the Compose service from the Quick Start
running, create a test database once and run the test commands with its URL in
a subshell. Keep a valid `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in `.env`.

```bash
docker compose exec db createdb -U nextrail nextrail_test
(
  export DATABASE_URL=postgres://nextrail:nextrail@localhost:5432/nextrail_test
  pnpm db:migrate
  pnpm test:integration
  pnpm exec playwright install chromium
  pnpm e2e
)
```

Playwright builds and starts a production server on port 3100 by default. Set
`E2E_DEV=1` to run against a development server started by Playwright. Browser
failure evidence and the HTML report are written under `artifacts/`.

The standalone image builds with `docker build -t nextrail .`. Apply migrations
separately and supply `DATABASE_URL`, `BETTER_AUTH_URL`, and
`BETTER_AUTH_SECRET` at container runtime.

## Working with agents

Start with [AGENTS.md](AGENTS.md) and pick the skill for the task from
[.agents/skills](.agents/skills). The [agent skills guide](docs/AGENT_SKILLS.md)
explains how the workflows and checks fit together.

For a new domain, preview the generated files with
`pnpm gen:module note --dry-run` and then generate with `pnpm gen:module note`.
Implement the requested fields and rules, replace all scaffold markers, and run
`pnpm check:modules` before generating a migration. The
[scaffold-module skill](.agents/skills/scaffold-module/SKILL.md) walks through
migration review, browser tests, and verification.

## Project structure

| Path                      | Contents                                                           |
| ------------------------- | ------------------------------------------------------------------ |
| `app/`                    | App Router pages, layouts, and route handlers                      |
| `modules/`                | Auth and tasks domains, including schemas, services, UI, and tests |
| `components/`             | Shared UI primitives, layout, and cross-domain components          |
| `lib/`                    | Database, environment validation, action clients, and logging      |
| `drizzle/` and `scripts/` | Migrations, seed, module generation, and checks                    |
| `e2e/`                    | Playwright specs, page objects, and test data factories            |
| `.agents/skills/`         | Task-specific workflows for coding agents                          |
| `docs/`                   | Architecture, code standard, agent workflows, and product scope    |

See the [architecture guide](docs/ARCHITECTURE.md) and
[contributor guide](CONTRIBUTING.md) for more detail.

## License

nextrail is an independent project and is not affiliated with Vercel. It is
released under the [MIT License](LICENSE).
