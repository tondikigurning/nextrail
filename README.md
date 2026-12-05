This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Local database and demo seed

Copy `.env.example` to `.env` and set `BETTER_AUTH_SECRET` to a unique
value of at least 32 characters. Start PostgreSQL with `docker compose up -d db`
and apply migrations with `pnpm db:migrate`.

To seed a demo account and two tasks, set `DEMO_SEED_EMAIL` and
`DEMO_SEED_PASSWORD` (at least eight characters) in your environment or
`.env`, then run `pnpm db:seed`. Running it again keeps existing task edits
and does not change an existing account's password. If the email already
belongs to an account, sign in with that account's existing credentials.

## Testing

`pnpm test` runs unit tests without a database. For integration and end-to-end
tests, use a dedicated disposable PostgreSQL database, set `DATABASE_URL`,
`BETTER_AUTH_URL`, and a `BETTER_AUTH_SECRET` of at least 32 characters, and
run `pnpm db:migrate`. Tests create unique users and remove their own data.

Run `pnpm test:integration` for the PostgreSQL service tests. Install Chromium
with `pnpm exec playwright install chromium`, then run `pnpm e2e`. Playwright
starts its own development server on port 3100 and sets its auth URL to match.
To test the production server, run `pnpm build` and then
`E2E_PRODUCTION=1 pnpm e2e` in Git Bash. Failure evidence and the HTML report
are written to `artifacts/`.

The production image can be built with `docker build -t nextrail .`. Supply
`DATABASE_URL`, `BETTER_AUTH_URL`, and `BETTER_AUTH_SECRET` at container runtime;
apply database migrations separately before starting the application.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
