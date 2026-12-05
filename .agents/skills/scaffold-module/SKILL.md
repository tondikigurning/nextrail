---
name: scaffold-module
description: Use when adding a domain feature that needs its own database table, actions, and UI.
---

# Scaffold a module

1. Derive the domain name and fields from the request. Confirm ambiguous domain requirements before generating. Use a lowercase kebab-case name and read the [Code Standard sections](references/code-standard.md).
2. Run `pnpm gen:module <name>`. Add `--dry-run` to preview paths when useful. The generator creates the Drizzle table and relations, Zod schemas, service, safe actions, public APIs, dashboard CRUD pages, and unit test stubs. It registers the schema and dashboard navigation.
3. Fill in business rules, enforce ownership and permissions in the service, and update validation, queries, and UI for the requested fields and states.
4. Use [database-workflow](../database-workflow/SKILL.md) to generate, review, and apply the migration.
5. Complete the unit tests with a mocked database. Add a PostgreSQL integration test for non-trivial queries and an e2e spec using [agentic-testing](../agentic-testing/SKILL.md).
6. Run `pnpm verify`.
