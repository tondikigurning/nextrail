---
name: agentic-testing
description: Use when exploring or verifying a feature in the running app, writing Playwright end-to-end specs, or collecting browser evidence.
---

# Agentic testing

1. Read the [testing standard](references/code-standard.md) and [Playwright CLI setup](../../../CONTRIBUTING.md#playwright-cli). Consult the installed `.agents/skills/playwright-cli/SKILL.md` and its references for CLI commands.
2. Start the app with the disposable test database described in the [local testing setup](../../../README.md#testing). Explore the flow with `pnpm exec playwright-cli`, using snapshots to inspect pages, forms, and error states.
3. Turn the findings into happy-path, validation, permission, and edge-case scenarios as appropriate. Keep regression specs in `e2e/` using `@playwright/test`, Page Objects in `e2e/pages/`, and isolated data from `e2e/factories/` or the dedicated test seed. Name tests `should <behavior> when <condition>`.
4. Run `pnpm e2e` with a spec path to focus on the changed flow. Diagnose failures and rerun after fixes.
5. Capture evidence with the CLI. Use `screenshot --filename=artifacts/<scenario>.png` for screenshots and `video-start artifacts/<scenario>.webm` followed by `video-stop` for recordings. Summarize scenarios, pass or fail status, and evidence paths.
6. Run `pnpm verify`.
