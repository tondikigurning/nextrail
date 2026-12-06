import { checkDocs } from "./check-docs/validation";

const errors = checkDocs(process.cwd());
if (errors.length > 0) {
  process.stderr.write(`${errors.join("\n")}\n`);
  process.exitCode = 1;
}
