import { checkSkills } from "./check-skills/validation";

const errors = checkSkills(process.cwd());
if (errors.length > 0) {
  process.stderr.write(`${errors.join("\n")}\n`);
  process.exitCode = 1;
}
