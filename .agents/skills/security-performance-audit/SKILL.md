---
name: security-performance-audit
description: Use for user input rendered in the UI, links, and forms, and when reviewing authentication, authorization, other user input, redirects, cookies, caching, or performance-sensitive application changes.
---

# Security and performance audit

1. Read the [Code Standard sections](references/code-standard.md) relevant to the change.
2. Trace authentication through the action and ownership or permission checks through the service. Check Zod validation, redirect and cookie handling, dependency pins, and the handling of secrets in environment variables, client bundles, and logs.
3. Trace user-entered URLs from the form through server action validation to every rendered link. Use `httpUrlSchema` from `@/lib/utils/http-url.util` to allow only HTTP and HTTPS and reject schemes such as `javascript:` and `data:`. Verify that links use validated destinations and `rel="noopener noreferrer"`. Check that feature tests cover a rejected scheme and assert the rendered `href` and `rel`.
4. Review server and client boundaries, cache scope and tags, invalidation after mutations, and Suspense placement. Check for N+1 queries, missing indexes, and unnecessary client bundle weight.
5. Report findings by severity with file locations and concrete fixes. Identify checks that need runtime evidence.
6. Run `pnpm verify`.
