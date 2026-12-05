# Product Requirements Document: Next.js Agentic Starter

> Status: draft v0.2. Items marked **[Proposed]** are suggestions not yet confirmed. Items marked **[TBD]** are open.
> Companion document: [`CODE_STANDARD.md`](./CODE_STANDARD.md) (approved, v0.1).

---

## 1. Overview

A fullstack **Next.js starter repository** that ships with a fixed, opinionated set of best-practice packages already initialized and wired together, plus a set of **agent skills** so AI coding agents can build on top of it consistently and safely.

The goal is that a developer (or an AI agent) clones the repository and immediately starts building features, without spending days on setup, library choices, or inventing project conventions.

### Positioning

> **The agent-native Next.js starter:** a fullstack Next.js base designed so AI coding agents write high-quality, consistent code from the first commit.

This sentence is the first line of the README. The pre-wired stack is the foundation; the agent skills and lint-enforced standard are the differentiator.

## 2. Problem Statement

- Starting a new Next.js fullstack project repeatedly costs time: choosing and wiring ORM, auth, UI kit, state, testing, CI, and folder structure.
- Without enforced conventions, AI agents generate inconsistent structure and code, and quality drifts as a project grows.
- Existing starters are either minimal (no real stack) or heavy with optional features and choices, and rarely designed for agentic development.

## 3. Goals

1. **Ready to use.** Every included package is installed, configured, and working together on first run.
2. **Opinionated.** One fixed stack, no menus of alternatives.
3. **Agent-native.** Skills, `AGENTS.md`, and machine-enforced rules make agents produce code that follows the standard.
4. **Enforced quality.** Structure and code standard rules fail lint/CI when violated.
5. **Open-source friendly.** Documented in English, MIT licensed, distributed as a GitHub Template Repository.
6. **Widely adopted.** Built to be discovered, trusted, and used by many developers on GitHub, not only by the maintainer (see section 10.1).

## 4. Non-Goals (v1)

The following are intentionally **out of scope** for v1:

- Internationalization (i18n)
- Email sending
- File upload / object storage
- Payments / billing
- Multi-tenancy
- Admin panel
- Alternative stacks or runtime-selectable options (for example, other ORMs or auth libraries)
- A CLI generator and automated upgrade path (planned post-v1, see section 12; v1 is template-only)
- Git workflow skill

## 5. Target Users

| User                                           | Use                                                                                                              |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Maintainer                                     | Personal starting point for startup projects, freelance projects, and side projects                              |
| Open-source developers (broad GitHub audience) | Anyone who wants a production-minded Next.js fullstack base, especially developers working with AI coding agents |
| Agents                                         | Claude Code, Codex, and other coding agents that read `AGENTS.md` and skills (agentskills.io-compatible format)  |

## 6. Tech Stack (fixed)

| Concern            | Choice                                                                  |
| ------------------ | ----------------------------------------------------------------------- |
| Framework          | Next.js 16.4.5 (App Router), `cacheComponents` + React Compiler enabled |
| Language           | TypeScript (strict)                                                     |
| Package manager    | pnpm                                                                    |
| Database / ORM     | PostgreSQL + Drizzle ORM (UUID v7 primary keys)                         |
| Auth               | Better Auth (self-hosted in the repo)                                   |
| Client-server      | Server Actions + Route Handlers, via next-safe-action                   |
| UI                 | shadcn/ui + Tailwind CSS                                                |
| Client state       | Zustand                                                                 |
| Server state       | TanStack Query                                                          |
| Forms / validation | React Hook Form + Zod                                                   |
| Testing            | Vitest (unit, integration) + Playwright (e2e)                           |
| Lint / format      | ESLint + Prettier                                                       |
| CI/CD / deploy     | GitHub Actions, Docker, Vercel as primary target                        |
| Dependency updates | Renovate or Dependabot, weekly; core deps pinned exactly                |

Details and rules: see `CODE_STANDARD.md`.

## 6.1 Architecture Summary

- Hybrid structure: `app/` for thin routing, domain logic in `modules/<domain>/`.
- Layering inside a module: Action → Service → Drizzle; services return `Result`.
- Modules expose a public API through `index.ts` (client-safe) and `server.ts` (server-only).
- Shared UI in `components/{ui,layout,shared}`.
- Full detail in `CODE_STANDARD.md` and `ARCHITECTURE.md`.

## 7. Scope: What Ships in v1

### 7.1 Built-in modules

1. **Auth module** (Better Auth)
   - Email + password sign up / sign in / sign out
   - OAuth with Google and GitHub (enabled by filling environment variables)
   - Session handling integrated with the safe-action `authedAction` client
2. **Example CRUD module** (for example `tasks` or `notes`)
   - Serves as the **reference implementation** of every pattern in the code standard: schema, Drizzle table, service with `Result`, thin actions, Server Component reads, a TanStack Query interactive example, forms, unit/integration/e2e tests.
   - Ownership/permission checks demonstrated in the service layer.

### 7.2 Built-in UI

- Simple landing page
- Auth pages (sign in, sign up)
- Dashboard shell: sidebar + topbar, dark mode support, responsive
- shadcn/ui primitives pre-installed in `components/ui`

### 7.3 Developer experience

- Docker Compose for local PostgreSQL
- Seed data script
- Environment variable validation with Zod (fails fast with clear messages)
- **One-command setup** (install, env template copy, DB up, migrate, seed)
- Scripts for dev, build, lint, typecheck, test, e2e, db generate/migrate/seed

### 7.4 Quality gates

- ESLint rules enforcing: file size limits per file type, module boundaries and public-API-only imports, no default exports (except Next.js required files), `jsx-a11y` at error level
- TypeScript strict, `server-only` boundary
- CI (GitHub Actions): lint, typecheck, unit + integration (Postgres service container), e2e, build
- Dockerfile for production image

## 8. Agent Enablement

### 8.1 Layout

- Single source of truth: `.agents/skills/<skill-name>/SKILL.md` and root `AGENTS.md`.
- Claude Code compatibility through symlink/pointer: `.claude/skills` and `CLAUDE.md`.
- Skills follow the agentskills.io format so other agents can consume them.

### 8.2 Core skills

| Skill                  | Purpose                                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| `nextjs-best-practice` | Enforces module structure, code standard, RSC vs client decisions, caching rules                   |
| `scaffold-module`      | Generates a new module end to end: Drizzle schema + migration, schema, service, actions, UI, tests |
| `agentic-testing`      | Explore the app, derive scenarios, run Playwright, collect evidence (screenshots/video)            |
| `database-workflow`    | Drizzle schema changes, migration generation and review, seeding                                   |

### 8.3 Additional skills

| Skill                        | Purpose                                        |
| ---------------------------- | ---------------------------------------------- |
| `code-review`                | Checklist the agent runs before opening a PR   |
| `ui-conventions`             | shadcn/ui, Tailwind, accessibility conventions |
| `security-performance-audit` | Security and performance review pass           |

### 8.4 Principles for skills

- Skills reference `CODE_STANDARD.md` rather than duplicating it.
- Skills end with a verification step (lint, typecheck, tests must pass).
- Each skill is small, single-purpose, and has clear triggers in its description.

## 9. Documentation Deliverables

| File                                | Content                                                           |
| ----------------------------------- | ----------------------------------------------------------------- |
| `README.md`                         | What it is, quick start, stack, scripts, how to use as a template |
| `docs/PRD.md`                       | This document                                                     |
| `docs/CODE_STANDARD.md`             | Code standard (approved draft)                                    |
| `docs/ARCHITECTURE.md`              | Structure, layering, data flow, diagrams                          |
| `CONTRIBUTING.md`                   | How to contribute, PR expectations                                |
| `LICENSE`                           | MIT                                                               |
| `CODE_OF_CONDUCT.md`, `SECURITY.md` | Community and security reporting policies                         |
| `.github/`                          | Issue templates, PR template, CI workflows                        |
| `CHANGELOG.md`                      | Release notes per version                                         |

All documentation and code is written in English.

## 10. Distribution and License

- Distributed as a **GitHub Template Repository** ("Use this template").
- License: **MIT**.

### 10.1 Adoption and Community

To be usable by many people on GitHub, v1 ships with:

- **README as landing page:** positioning line, live demo link, screenshots, CI badge, stack table, three-command quick start, "how agents use this" section.
- **Live demo** deployed on Vercel.
- **Community files:** issue and PR templates, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CONTRIBUTING.md`, GitHub Discussions enabled.
- **Discoverability:** descriptive repository topics (for example `nextjs`, `starter`, `template`, `ai-agents`, `agent-skills`, `drizzle`, `better-auth`) and a social preview image.
- **Releases:** semantic versioning, tagged releases, and a changelog so users know what changed.
- **Upgrade story:** because template repositories cannot pull upstream updates, document how to track upstream changes manually in v1; a CLI generator or update tool is a post-v1 roadmap item.
- **Contribution flow:** "good first issue" labels and a short guide on how to propose changes to the standard or skills.

## 11. Success Criteria

1. From clone to a running app with a seeded database in **under 10 minutes** following the README.
2. An AI agent can create a **new module via the `scaffold-module` skill** and the result passes lint, typecheck, tests, and CI without manual fixes.
3. Violating a structure or code standard rule makes lint or CI **fail**.
4. The example CRUD module covers every pattern in the code standard, so agents and humans can copy from it.
5. **Adoption signals** (targets **[TBD]**): GitHub stars, number of repositories created from the template, external contributors, and issues or discussions opened by outside users.

## 12. Milestones **[Proposed]**

| Phase        | Output                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------- |
| M1           | Repo skeleton: Next.js init, pinned deps, ESLint rules, `docs/` baseline                      |
| M2           | Core infra: Drizzle + Postgres Docker, env validation, Better Auth, safe-action clients       |
| M3           | Example CRUD module + UI shell + landing and auth pages                                       |
| M4           | Testing setup (Vitest, Postgres integration, Playwright) + CI + Dockerfile                    |
| M5           | Skills + `AGENTS.md`; validate by having an agent scaffold a new module                       |
| M6           | Docs polish, README as landing page, live demo, community files, license, publish as template |
| M7 (post-v1) | Upgrade path: CLI generator or update tool, optional add-ons based on community feedback      |

## 13. Risks and Mitigations **[Proposed]**

| Risk                                                                               | Mitigation                                                                                    |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Pinned versions go stale                                                           | Weekly Renovate/Dependabot PRs; CI gates upgrades                                             |
| Next.js 16 features (`cacheComponents`, React Compiler) change or have rough edges | Pin exact version; document known caveats in `ARCHITECTURE.md`                                |
| Strict lint rules frustrate users                                                  | Clear error messages; rules documented with rationale in `CODE_STANDARD.md`                   |
| Skills drift from code standard                                                    | Skills reference the standard; the agentic validation step in M5 is repeated on major changes |
| Opinionated stack limits adoption                                                  | Accepted trade-off; clear positioning in README                                               |

## 14. Open Items

- [ ] Project / repository name **[TBD]**
- [ ] Final max-line numbers per file type (see `CODE_STANDARD.md` section 10)
- [ ] Remaining code standard rules: Drizzle schema, hooks, stores, utils, detailed e2e, error handling and logging
- [ ] Which example domain to use: `tasks` or `notes`
- [ ] Exact CI matrix and Node.js version policy
- [ ] Adoption targets (stars, template usage) and the timeframe
- [ ] Project name with discoverability in mind (searchable, short, agent-related keyword)
- [ ] Launch plan (where to announce: Reddit, X, Hacker News, dev communities)
