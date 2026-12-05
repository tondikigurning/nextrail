import { expect, type Page } from "@playwright/test";

type TaskData = { title: string; description: string };
export class TasksPage {
  constructor(private readonly page: Page) {}
  async expectList() {
    await expect(this.page).toHaveURL(/\/dashboard\/tasks\/?$/);
  }
  async visit() {
    await this.page.goto("/dashboard/tasks");
  }
  async create(task: TaskData) {
    await this.page.getByRole("link", { name: "New task" }).click();
    await this.fill(task);
    await this.page.getByRole("button", { name: "Create task" }).click();
  }
  async open(title: string) {
    await this.page.getByRole("link", { name: title }).click();
  }
  async expectDetails(task: TaskData) {
    await expect(
      this.page.getByRole("heading", { name: task.title }),
    ).toBeVisible();
    await expect(
      this.page.getByText(task.description, { exact: true }),
    ).toBeVisible();
  }
  async edit(task: TaskData) {
    await this.page.getByRole("link", { name: "Edit", exact: true }).click();
    await this.fill(task);
    await this.page.getByRole("button", { name: "Save changes" }).click();
  }
  async toggle(title: string) {
    const checkbox = this.page.getByRole("checkbox", {
      name: new RegExp(`^Mark ${title} (complete|incomplete)$`),
    });
    await expect(checkbox).toHaveAttribute("data-hydrated", "true");
    await checkbox.click();
    await expect(
      this.page.getByRole("checkbox", { name: `Mark ${title} incomplete` }),
    ).toBeChecked();
    await expect(checkbox).toBeEnabled();
  }
  async expectCompleted(title: string) {
    await expect(
      this.page.getByRole("checkbox", { name: `Mark ${title} incomplete` }),
    ).toBeChecked();
  }
  async reload() {
    await this.page.reload();
  }
  async remove() {
    this.page.once("dialog", (dialog) => dialog.accept());
    await this.page
      .getByRole("button", { name: "Delete", exact: true })
      .click();
  }
  async expectAbsent(title: string) {
    await expect(this.page.getByRole("link", { name: title })).toHaveCount(0);
  }
  private async fill(task: TaskData) {
    await expect(
      this.page
        .locator('form[data-hydrated="true"]')
        .filter({ has: this.page.getByLabel("Title") }),
    ).toBeVisible();
    await this.page.getByLabel("Title").fill(task.title);
    await this.page.getByLabel("Description").fill(task.description);
  }
}
