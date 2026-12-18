import {
  pgTable,
  serial,
  varchar,
  integer,
  pgEnum,
  text,
  check,
  index,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  balance: integer("balance").notNull(),
});

export const transferStatus = pgEnum("transfer_status", [
  "completed",
  "failed",
]);

export const transfers = pgTable(
  "transfers",
  {
    id: serial("id").primaryKey(),
    fromAccountId: integer("from_account_id")
      .notNull()
      .references(() => accounts.id),
    toAccountId: integer("to_account_id")
      .notNull()
      .references(() => accounts.id),
    amount: integer("amount").notNull(),
    status: transferStatus("status").notNull(),
    failureReason: text("failure_reason"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    check("amount_positive", sql`${t.amount} > 0`),
    check("different_accounts", sql`${t.fromAccountId} <> ${t.toAccountId}`),
    index("transfers_from_idx").on(t.fromAccountId),
    index("transfers_to_idx").on(t.toAccountId),
  ],
);
