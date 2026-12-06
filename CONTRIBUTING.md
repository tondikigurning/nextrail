# Contributing

## Windows symlink support

Enable Windows Developer Mode or use an elevated shell with permission to
create symlinks. Clone with `git clone -c core.symlinks=true <repository-url>`
so Git checks out `.claude/skills` as a symlink to `../.agents/skills`.
For an existing clone, run `git config core.symlinks true` and check out
`.claude/skills` again if Git created a plain file.

## Playwright CLI

After `pnpm install`, run `pnpm exec playwright-cli install --skills=agents`
from the repository root. The pinned CLI installs its skill to
`.agents/skills/playwright-cli/SKILL.md` and keeps it local to this checkout.
Rerun the installer when the pinned version changes. The generated skill files
and CLI session output are gitignored. Save screenshots and videos under
`artifacts/`. See the [Playwright CLI skill documentation](https://playwright.dev/agent-cli/skills).
