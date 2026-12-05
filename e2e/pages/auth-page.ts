import { expect, type Page } from "@playwright/test";
import type { TestUser } from "../factories/user";

export class AuthPage {
  constructor(private readonly page: Page) {}
  async signUp(user: TestUser) {
    await this.page.goto("/sign-up");
    await this.waitForHydration();
    await this.page.getByLabel("Name").fill(user.name);
    await this.page.getByLabel("Email").fill(user.email);
    await this.page.getByLabel("Password").fill(user.password);
    await this.page.getByRole("button", { name: "Create account" }).click();
  }
  async signIn(user: TestUser) {
    await this.page.goto("/sign-in");
    await this.waitForHydration();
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
  async expectHydratedSignIn() {
    await this.page.goto("/sign-in");
    await this.waitForHydration();
    await expect(
      this.page.getByRole("button", { name: "Sign in" }),
    ).toBeEnabled();
  }
  async visitProtected() {
    await this.page.goto("/dashboard/tasks");
  }
  private async waitForHydration() {
    await expect(this.page.locator('form[data-hydrated="true"]')).toBeVisible();
  }
  async expectSafeUnhydratedSubmission(
    mode: "sign-in" | "sign-up",
    user: TestUser,
  ) {
    await this.page.goto(`/${mode}`);
    const form = this.page.locator("form");
    await expect(form).toHaveAttribute("method", "post");
    await expect(form).toHaveAttribute("data-hydrated", "false");
    await expect(
      form.getByRole("button", {
        name: mode === "sign-up" ? "Create account" : "Sign in",
      }),
    ).toBeDisabled();
    if (mode === "sign-up") await this.page.getByLabel("Name").fill(user.name);
    await this.page.getByLabel("Email").fill(user.email);
    await this.page.getByLabel("Password").fill(user.password);
    await this.page.route(`**/${mode}`, async (route) => {
      expect(route.request().method()).toBe("POST");
      expect(route.request().url()).not.toContain(user.email);
      expect(route.request().url()).not.toContain(user.password);
      await route.fulfill({ status: 204 });
    });
    const request = this.page.waitForRequest(
      (req) => req.method() === "POST" && req.url().includes(`/${mode}`),
    );
    await form.evaluate((element: HTMLFormElement) => element.submit());
    await request;
    expect(this.page.url()).not.toContain(user.email);
    expect(this.page.url()).not.toContain(user.password);
  }
}
