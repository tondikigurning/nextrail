---
name: nextjs-best-practice
description: Use when changing Next.js application code or deciding where logic belongs, how to read or cache data, or where to place a Server or Client Component boundary.
---

# Next.js best practice

1. Identify the layer being changed. Read the relevant installed Next.js guide under `node_modules/next/dist/docs/`, then consult the [Code Standard sections](references/code-standard.md) for that layer.
2. Use `modules/tasks` as the reference for thin routes and actions, client-safe versus server-only module exports, and services that return `Result`.
3. Review the data path. Keep interactivity at the smallest client boundary, place dynamic reads under Suspense where Cache Components requires it, and verify caching and invalidation together.
4. Check naming, exports, and file size before finishing. Leave memoization to the React Compiler unless stable identity is required for correctness.
5. Run `pnpm verify`.
