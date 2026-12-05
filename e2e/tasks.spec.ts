import { test } from "./support/fixtures";
import { createTask } from "./factories/task";
import { TasksPage } from "./pages/tasks-page";
import { startSession } from "./support/session";

test("should show task details when a user creates a task", async ({
  page,
  user,
  database,
}) => {
  const id = await database.seedUser(user);
  await startSession(page, database, id);
  const tasks = new TasksPage(page);
  await tasks.visit();
  await tasks.expectList();
  const task = createTask();
  await tasks.create(task);
  await tasks.expectDetails(task);
});
test("should show updated details when a user edits a task", async ({
  page,
  user,
  database,
}) => {
  const id = await database.seedUser(user);
  const task = createTask();
  await database.seedTask(id, task);
  await startSession(page, database, id);
  const tasks = new TasksPage(page);
  await tasks.visit();
  await tasks.expectList();
  await tasks.open(task.title);
  const updated = createTask();
  await tasks.edit(updated);
  await tasks.expectDetails(updated);
});
test("should mark a task complete when a user toggles it", async ({
  page,
  user,
  database,
}) => {
  const id = await database.seedUser(user);
  const task = createTask();
  await database.seedTask(id, task);
  await startSession(page, database, id);
  const tasks = new TasksPage(page);
  await tasks.visit();
  await tasks.expectList();
  await tasks.toggle(task.title);
  await tasks.reload();
  await tasks.expectCompleted(task.title);
  await tasks.open(task.title);
  await tasks.expectDetails(task);
});
test("should remove a task when a user confirms deletion", async ({
  page,
  user,
  database,
}) => {
  const id = await database.seedUser(user);
  const task = createTask();
  await database.seedTask(id, task);
  await startSession(page, database, id);
  const tasks = new TasksPage(page);
  await tasks.visit();
  await tasks.expectList();
  await tasks.open(task.title);
  await tasks.remove();
  await tasks.expectList();
  await tasks.expectAbsent(task.title);
});
