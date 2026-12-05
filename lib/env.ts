import { z } from "zod";

const optional = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional(),
);
export const serverSchema = z
  .object({
    DATABASE_URL: z.url(),
    BETTER_AUTH_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,
    GITHUB_CLIENT_ID: optional,
    GITHUB_CLIENT_SECRET: optional,
    DEMO_SEED_EMAIL: optional,
    DEMO_SEED_PASSWORD: optional,
  })
  .superRefine((env, ctx) => {
    for (const [id, secret] of [
      ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"],
    ] as const) {
      if (Boolean(env[id]) !== Boolean(env[secret]))
        ctx.addIssue({
          code: "custom",
          message: `${id} and ${secret} must both be set`,
          path: [id],
        });
    }
  });
export const clientSchema = z.object({});
export function getServerEnv() {
  return serverSchema.parse(process.env);
}
export function getClientEnv() {
  return clientSchema.parse({});
}
export function getSeedCredentials() {
  return z
    .object({
      DEMO_SEED_EMAIL: z.email(),
      DEMO_SEED_PASSWORD: z.string().min(8).max(128),
    })
    .parse(process.env);
}
