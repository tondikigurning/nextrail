import { parseArgs } from "node:util";
import { generateModule } from "./gen-module/generate";

try {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { "dry-run": { type: "boolean" } },
  });
  if (positionals.length !== 1) {
    throw new Error("Usage: pnpm gen:module <name> [--dry-run]");
  }
  const dryRun = values["dry-run"] ?? false;
  const paths = generateModule(process.cwd(), positionals[0], dryRun);
  process.stdout.write(`${paths.join("\n")}\n`);
  if (!dryRun) {
    process.stdout.write(
      "After customizing the schema, run pnpm db:generate.\n",
    );
  }
} catch (error) {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
}
