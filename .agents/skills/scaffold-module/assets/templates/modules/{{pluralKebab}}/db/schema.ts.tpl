// @gen-module-todo: customize the table fields.
import { relations } from "drizzle-orm";
import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "@/lib/db/schema";
import { createId } from "@/lib/db/id";

const table = pgTable(
  "{{tableName}}",
  {
    id: uuid().primaryKey().$defaultFn(createId),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text().notNull(),
    scaffoldDescription: text().notNull().default(""),
    scaffoldUrl: text().notNull().default(""),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (record) => [
    index("{{indexName}}").on(record.userId, record.createdAt),
  ],
);

const tableRelations = relations(table, ({ one }) => ({
  user: one(users, { fields: [table.userId], references: [users.id] }),
}));

export { table as {{pluralCamel}}, tableRelations as {{pluralCamel}}Relations };
