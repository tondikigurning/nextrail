---
name: code-review
description: Use when reviewing an implementation or checking changes before opening a pull request.
---

# Code review

1. Read the diff and callers against the [review references](references/code-standard.md). Check module boundaries, layering, error handling, test coverage, file sizes, naming, accessibility, and sensitive logging or `console.*`.
2. Report findings in severity order with file and line locations, impact, and a concrete fix. State any verification gaps.
3. Run `pnpm verify`.
