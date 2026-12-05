import { test } from "./support/fixtures";
import { AuthPage } from "./pages/auth-page";
import { TasksPage } from "./pages/tasks-page";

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
