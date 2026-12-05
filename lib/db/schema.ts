// Central Drizzle schema must collect each module's database tables.
export {
  users,
  sessions,
  accounts,
  verifications,
  usersRelations,
  sessionsRelations,
  accountsRelations,
} from "@/modules/auth/db/schema";
