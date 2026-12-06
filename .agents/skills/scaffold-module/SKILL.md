---
name: scaffold-module
description: Use when adding a domain feature that needs its own database table, actions, and UI.
---

# Scaffold a module

1. Derive the domain name and fields from the request. Confirm ambiguous domain requirements before generating. Use a lowercase kebab-case name and read the [Code Standard sections](references/code-standard.md).
2. Run `pnpm gen:module <name>`. Use `--dry-run` to preview the paths. The generator creates the CRUD module, dashboard routes, unit tests, and Playwright spec with a page object, factory, and database seed method. It registers the schema and dashboard navigation.
3. Resolve the generated `@gen-module-todo` markers and run `pnpm check:modules` before generating the migration. The gate also checks for reserved placeholder fields and required tests for dashboard modules. Use [agentic-testing](../agentic-testing/SKILL.md) to exercise the requested fields through the browser. Add a PostgreSQL integration test for non-trivial queries.
4. Run `pnpm db:generate` and follow [database-workflow](../database-workflow/SKILL.md) to review the migration. Run `pnpm db:migrate` against the dedicated test database, then run `pnpm e2e e2e/<plural>.spec.ts` using the generated plural name.
5. Use [security-performance-audit](../security-performance-audit/SKILL.md) for features that accept user input displayed in the UI or used in links. Render user-entered external URLs with `ExternalLink`. Run `pnpm verify` and `pnpm build`.

**Completion report.** Run `pnpm verify` before ending the turn, even if an earlier check fails. In the final response list each command and its result, including `pnpm check:modules`, `pnpm db:generate`, `pnpm db:migrate`, the focused e2e run, `pnpm verify`, and `pnpm build`. Include **INCOMPLETE** and the reason if any required step fails, is blocked, or is skipped.
