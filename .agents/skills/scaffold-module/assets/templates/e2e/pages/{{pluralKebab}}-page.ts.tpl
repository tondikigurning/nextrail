// @gen-module-todo: customize the form interaction and field assertions.
import { expect, type Page } from "@playwright/test";
import type { {{singularPascal}}Input } from "@/modules/{{pluralKebab}}";

export class {{pluralPascal}}Page {
  constructor(private readonly page: Page) {}

  async visit() {
    await this.page.goto("/dashboard/{{pluralKebab}}");
  }

  async open(title: string) {
    await this.page.getByRole("link", { name: title, exact: true }).click();
  }

  async create(record: {{singularPascal}}Input) {
    await this.page.getByRole("link", { name: "New {{singularLabel}}" }).click();
    await this.submit(record, "Create {{singularLabel}}");
  }

  async edit(record: {{singularPascal}}Input) {
    await this.page.getByRole("link", { name: "Edit", exact: true }).click();
    await this.submit(record, "Save changes");
  }

  async expectDetails(record: {{singularPascal}}Input) {
    await expect(this.page.getByRole("heading", { name: record.title, exact: true })).toBeVisible();
    await expect(this.page.getByText(record.scaffoldDescription, { exact: true })).toBeVisible();
    const source = this.page.getByRole("link", { name: record.scaffoldUrl, exact: true });
    await expect(source).toHaveAttribute("href", record.scaffoldUrl);
    await expect(source).toHaveAttribute("rel", "noopener noreferrer");
  }

  private async submit(record: {{singularPascal}}Input, buttonName: string) {
    const button = this.page.getByRole("button", { name: buttonName, exact: true });
    await expect(button).toBeEnabled();
    await this.page.getByLabel("Title").fill(record.title);
    await this.page.getByLabel("Description").fill(record.scaffoldDescription);
    await this.page.getByLabel("Source URL").fill(record.scaffoldUrl);
    await button.click();
  }
}
