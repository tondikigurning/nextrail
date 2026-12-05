---
name: database-workflow
description: Use when changing Drizzle tables or relations, generating or reviewing migrations, or updating database seed data.
---

# Database workflow

1. Read the [database standard](references/code-standard.md). Update the domain table and relations in `modules/<domain>/db/` and confirm the central schema exports new tables. Review UUID v7 keys, timestamps, FK delete behavior, and indexes against the standard.
2. Run `pnpm db:generate` for schema changes. Review the generated SQL for data loss, constraint failures on existing rows, and the order of backfills and constraints.
3. Apply with `pnpm db:migrate` against local PostgreSQL. Use a new migration to correct an applied migration.
4. Update seed data and factories when the schema changes. Run `pnpm db:seed` locally when validating seed changes.
5. Run `pnpm test:integration` against the dedicated test database.
6. Run `pnpm verify`.
