---
name: scaffold-module
description: Use when adding a domain feature that needs its own database table, actions, and UI.
---

# Scaffold a module

1. Derive the domain name and fields from the request. Confirm ambiguous domain requirements before generating. Use a lowercase kebab-case name and read the [Code Standard sections](references/code-standard.md).
2. Run `pnpm gen:module <name>`. Add `--dry-run` to preview paths when useful. The generator creates the Drizzle table and relations, Zod schemas, service, safe actions, public APIs, dashboard CRUD pages, and unit test stubs. It registers the schema and dashboard navigation.
3. Customize the Drizzle table, Zod create and update schemas, service, form, detail view, and list view for the requested fields. Enforce ownership and permissions in the service.
4. Update the generated service tests to exercise the requested fields and ownership with a mocked database. Update the generated schema tests to cover valid and invalid values for those fields. Add a PostgreSQL integration test for non-trivial queries.
5. Add a Playwright spec using [agentic-testing](../agentic-testing/SKILL.md). Submit the custom fields through the form and assert the saved result. Use page objects and isolated test data.
6. Search the new module, routes, and e2e files for the generated `description` placeholder before generating the migration. Replace `<domain>` with the generated plural name in `rg -ni -w description -- "modules/<domain>" "app/dashboard/<domain>" "e2e/<domain>.spec.ts"` and include any new e2e page objects, factories, and fixtures. Keep occurrences that represent an actual domain requirement.
7. Run `pnpm db:generate` and follow [database-workflow](../database-workflow/SKILL.md) to review and apply the migration locally. Apply the migration to the dedicated test database before running `pnpm e2e e2e/<domain>.spec.ts`.
8. Use [security-performance-audit](../security-performance-audit/SKILL.md) for features that accept user input displayed in the UI or used in links. Run `pnpm verify` and `pnpm build`.

**Completion gate.** Run `pnpm verify` before ending the turn, even if an earlier check fails. If it cannot run, state the blocker plainly. Report the outcomes of `pnpm db:generate`, the focused e2e run, `pnpm verify`, and `pnpm build` in the final response. Mark the work incomplete if any required step fails or is blocked.
