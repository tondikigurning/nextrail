import { test } from "./support/fixtures";
import { AuthPage } from "./pages/auth-page";
import { TasksPage } from "./pages/tasks-page";
import { createUser } from "./factories/user";

test("should hydrate the sign-in form when the page loads", async ({
  page,
}) => {
  await new AuthPage(page).expectHydratedSignIn();
});

for (const mode of ["sign-in", "sign-up"] as const) {
  test(`should keep credentials out of the URL when ${mode} submits before hydration`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      baseURL: "http://localhost:3100",
    });
    try {
      await context.route("**/*", async (route) => {
        if (
          route.request().resourceType() === "script" &&
          route.request().url().includes("/_next/")
        )
          await route.abort();
        else await route.continue();
      });
      await new AuthPage(
        await context.newPage(),
      ).expectSafeUnhydratedSubmission(mode, createUser());
    } finally {
      await context.close();
    }
  });
}

test("should create a session when a visitor signs up", async ({
  page,
  user,
}) => {
  await new AuthPage(page).signUp(user);
  await new TasksPage(page).expectList();
});
test("should enter the dashboard when an existing user signs in", async ({
  page,
  user,
  database,
}) => {
  await database.seedUser(user);
  await new AuthPage(page).signIn(user);
  await new TasksPage(page).expectList();
});
test("should return to sign in when a user signs out", async ({
  page,
  user,
  database,
}) => {
  await database.seedUser(user);
  const auth = new AuthPage(page);
  await auth.signIn(user);
  await new TasksPage(page).expectList();
  await auth.signOut();
  await auth.expectSignIn();
  await auth.visitProtected();
  await auth.expectSignIn();
});
test("should redirect to sign in when an anonymous visitor opens the dashboard", async ({
  page,
}) => {
  const auth = new AuthPage(page);
  await auth.visitProtected();
  await auth.expectSignIn();
});
