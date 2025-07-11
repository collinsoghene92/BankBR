import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  cpf: text("cpf").notNull().unique(),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bankAccounts = pgTable("bank_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  bankCode: varchar("bank_code", { length: 3 }).notNull(),
  bankName: text("bank_name").notNull(),
  agency: varchar("agency", { length: 4 }).notNull(),
  account: varchar("account", { length: 20 }).notNull(),
  accountType: varchar("account_type", { length: 20 }).notNull(), // checking, savings
  balance: decimal("balance", { precision: 12, scale: 2 }).default("0.00"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  transactionId: text("transaction_id").notNull().unique(),
  fromUserId: integer("from_user_id").references(() => users.id),
  toUserId: integer("to_user_id").references(() => users.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  method: varchar("method", { length: 10 }).notNull(), // PIX, TED, DOC
  status: varchar("status", { length: 20 }).notNull(), // pending, completed, held, failed, processing
  description: text("description"),
  recipientName: text("recipient_name").notNull(),
  recipientCpf: text("recipient_cpf"),
  recipientBank: text("recipient_bank"),
  recipientAgency: text("recipient_agency"),
  recipientAccount: text("recipient_account"),
  pixKey: text("pix_key"),
  pixKeyType: varchar("pix_key_type", { length: 20 }), // cpf, email, phone, random
  isRestricted: boolean("is_restricted").default(false),
  restrictionReason: text("restriction_reason"),
  canWithdraw: boolean("can_withdraw").default(true),
  notifyRecipient: boolean("notify_recipient").default(true),
  requiresManualApproval: boolean("requires_manual_approval").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  transactionId: integer("transaction_id").references(() => transactions.id),
  type: varchar("type", { length: 50 }).notNull(), // payment_received, payment_sent, payment_blocked, payment_failed
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fundRestrictions = pgTable("fund_restrictions", {
  id: serial("id").primaryKey(),
  transactionId: integer("transaction_id").references(() => transactions.id),
  restrictedAmount: decimal("restricted_amount", { precision: 12, scale: 2 }).notNull(),
  reason: text("reason").notNull(),
  restrictedBy: integer("restricted_by").references(() => users.id),
  restrictedAt: timestamp("restricted_at").defaultNow(),
  releasedAt: timestamp("released_at"),
  releasedBy: integer("released_by").references(() => users.id),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, released
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  bankAccounts: many(bankAccounts),
  transactionsFrom: many(transactions, { relationName: "fromUser" }),
  transactionsTo: many(transactions, { relationName: "toUser" }),
  notifications: many(notifications),
}));

export const bankAccountsRelations = relations(bankAccounts, ({ one }) => ({
  user: one(users, { fields: [bankAccounts.userId], references: [users.id] }),
}));

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
  fromUser: one(users, { fields: [transactions.fromUserId], references: [users.id], relationName: "fromUser" }),
  toUser: one(users, { fields: [transactions.toUserId], references: [users.id], relationName: "toUser" }),
  notifications: many(notifications),
  fundRestrictions: many(fundRestrictions),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
  transaction: one(transactions, { fields: [notifications.transactionId], references: [transactions.id] }),
}));

export const fundRestrictionsRelations = relations(fundRestrictions, ({ one }) => ({
  transaction: one(transactions, { fields: [fundRestrictions.transactionId], references: [transactions.id] }),
  restrictedByUser: one(users, { fields: [fundRestrictions.restrictedBy], references: [users.id], relationName: "restrictedBy" }),
  releasedByUser: one(users, { fields: [fundRestrictions.releasedBy], references: [users.id], relationName: "releasedBy" }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  transactionId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertFundRestrictionSchema = createInsertSchema(fundRestrictions).omit({
  id: true,
  restrictedAt: true,
  releasedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type FundRestriction = typeof fundRestrictions.$inferSelect;
export type InsertFundRestriction = z.infer<typeof insertFundRestrictionSchema>;
