import { readFileSync } from "node:fs";
import { serverSchema, clientSchema } from "../lib/env";

const keys = [
  ...Object.keys(serverSchema.shape),
  ...Object.keys(clientSchema.shape),
];
const listed = readFileSync(".env.example", "utf8")
  .split(/\r?\n/)
  .map((line) => line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=/)?.[1])
  .filter((value): value is string => Boolean(value));
if (
  new Set(listed).size !== listed.length ||
  keys.some((key) => !listed.includes(key)) ||
  listed.some((key) => !keys.includes(key))
)
  throw new Error(".env.example does not match the environment schemas");
