# Agent skills

Start with [AGENTS.md](../AGENTS.md) for repository rules, commands, and skill
selection. The [Code Standard](CODE_STANDARD.md) defines code conventions.
Skills turn those conventions into steps for specific tasks.

## Finding the right skill

Repository skills live in [`.agents/skills/`](../.agents/skills/). Each skill
has a `SKILL.md` with a name and description in YAML frontmatter, a workflow,
and references to the Code Standard. The scaffold skill also contains the
generator templates. Claude Code reads [`CLAUDE.md`](../CLAUDE.md), which
points to `AGENTS.md`, and uses the `.claude/skills` symlink. See the
[Windows symlink instructions](../CONTRIBUTING.md#windows-symlink-support) if
you want to use this integration on Windows.

| Skill                                                                               | Use it for                                                                                  |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [nextjs-best-practice](../.agents/skills/nextjs-best-practice/SKILL.md)             | Changes to routes, modules, data flow, caching, and component boundaries                    |
| [scaffold-module](../.agents/skills/scaffold-module/SKILL.md)                       | A new domain module with its own data, actions, and dashboard UI                            |
| [database-workflow](../.agents/skills/database-workflow/SKILL.md)                   | Schema changes, migrations, seeds, and PostgreSQL checks                                    |
| [ui-conventions](../.agents/skills/ui-conventions/SKILL.md)                         | Pages, layouts, and components, including accessibility and form hydration                  |
| [agentic-testing](../.agents/skills/agentic-testing/SKILL.md)                       | Browser exploration, end-to-end scenarios, and test evidence                                |
| [code-review](../.agents/skills/code-review/SKILL.md)                               | Reviewing changes and preparing a pull request                                              |
| [security-performance-audit](../.agents/skills/security-performance-audit/SKILL.md) | Authentication, authorization, user input, links, caching, or performance-sensitive changes |

When changing or adding a feature that displays user input or uses it in
links, also run the security and performance audit. Validate user-entered
URLs with `httpUrlSchema` in the form and action schema. Use `ExternalLink`
to render them and test the rejected schemes and rendered link attributes.
For React Hook Form, follow the
[form hydration rule](CODE_STANDARD.md#8-react-components).

Install the optional browser exploration skill using the
[Playwright CLI setup](../CONTRIBUTING.md#playwright-cli). Its files and
session output are local to the checkout. Save browser test evidence under
`artifacts/`.

## Module completion

1. Confirm the domain and fields. Preview generator output with
   `pnpm gen:module note --dry-run`, then run `pnpm gen:module note` to create
   the module, dashboard routes, unit tests, and Playwright coverage.
2. Implement the requested behavior and tests. Resolve every
   `@gen-module-todo` marker and replace the reserved scaffold description
   and URL fields. Run `pnpm check:modules` before generating any migration.
3. Run `pnpm db:generate` and review the SQL, then run `pnpm db:migrate`
   against the disposable test database. Add an integration test for
   non-trivial queries.
4. Explore the feature in the browser and run the focused spec, for example
   `pnpm e2e e2e/notes.spec.ts`. Run the relevant audit, `pnpm verify`, and
   `pnpm build`. Include the required commands and results in the completion
   report, including any failures or skips.

## Automated checks

| Mechanism            | Coverage                                                                                                                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check:modules` | Finds scaffold markers and reserved fields under `modules/`, `app/dashboard/`, and `e2e/`. Dashboard modules registered in navigation need service and schema unit tests and an e2e spec. Also runs in CI. |
| `pnpm check:skills`  | Checks each skill directory for `SKILL.md`, valid frontmatter, a matching name, a description, and working local links and Markdown anchors in the skill and its references.                               |
| `pnpm check:docs`    | Checks documented pnpm scripts and supported CLI invocations in the README, docs, agent instructions, and contributor guide.                                                                               |
| `pnpm verify`        | Runs the module gate, lint, typecheck, unit tests, and the environment, skill, and documentation checks.                                                                                                   |
| Husky pre-commit     | Runs lint-staged and typecheck. Keep hooks enabled and fix the underlying failure if a commit stops.                                                                                                       |
| GitHub Actions       | Runs lint, typecheck, unit tests, module, environment and documentation checks, PostgreSQL integration tests, browser tests, and the production build.                                                     |

## Known limitations

The module gate checks markers, reserved fields, and test file presence.
Contributors review whether the implementation meets domain requirements and
whether the tests exercise the requested behavior. Skill validation checks
metadata and references. Agent skill selection and completion of manual steps
such as migration review, browser exploration, evidence capture, and security
review rely on contributors. Run the integration tests, browser tests, and
production build separately when the change calls for them.
