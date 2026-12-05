import { expect, type Page } from "@playwright/test";
import type { TestUser } from "../factories/user";

export class AuthPage {
  constructor(private readonly page: Page) {}
  async signUp(user: TestUser) {
    await this.page.goto("/sign-up");
    await this.page.getByLabel("Name").fill(user.name);
    await this.page.getByLabel("Email").fill(user.email);
    await this.page.getByLabel("Password").fill(user.password);
    await this.page.getByRole("button", { name: "Create account" }).click();
  }
  async signIn(user: TestUser) {
    await this.page.goto("/sign-in");
    await this.page.getByLabel("Email").fill(user.email);
    await this.page.getByLabel("Password").fill(user.password);
    await this.page.getByRole("button", { name: "Sign in" }).click();
  }
  async signOut() {
    await this.page.getByRole("button", { name: "Sign out" }).click();
  }
  async expectSignIn() {
    await expect(this.page).toHaveURL(/\/sign-in/);
  }
  async visitProtected() {
    await this.page.goto("/dashboard/tasks");
  }
}
