# Contributing

Use the [Quick Start](README.md#quick-start) to set up the project. Read
[AGENTS.md](AGENTS.md) and the [Code Standard](docs/CODE_STANDARD.md) before
changing code. Use the tasks module as a reference.

Open an issue to propose a substantial change. For changes to the code standard
or a skill, describe the problem, propose the new rule or step, and show how
you verified it. Keep pull requests focused and use conventional commit
messages. Add tests for new behavior and run `pnpm verify` before sending a
pull request. Include the results of any relevant PostgreSQL and browser tests.
Keep Git hooks enabled and fix failed checks before committing.

Send security reports through the private channel in [SECURITY.md](SECURITY.md).

## Keeping a derived project current

Review the [changelog](CHANGELOG.md) before applying upstream changes to a
project started from nextrail. Compare the relevant upstream changes with
your project, carry over those you need, and run your project's checks.

## Windows symlink support

Enable Windows Developer Mode or use an elevated shell with permission to
create symlinks. Clone with `git clone -c core.symlinks=true <repository-url>`
so Git checks out `.claude/skills` as a symlink to `../.agents/skills`.
Use a fresh clone with that option if Git previously checked out a plain file.

## Playwright CLI

After `pnpm install`, run `pnpm exec playwright-cli install --skills=agents`
from the repository root. The pinned CLI installs its skill to
`.agents/skills/playwright-cli/SKILL.md` and keeps it local to this checkout.
Rerun the installer when the pinned version changes. The generated skill files
and CLI session output are gitignored. Save screenshots and videos under
`artifacts/`. See the [Playwright CLI skill documentation](https://playwright.dev/agent-cli/skills).
