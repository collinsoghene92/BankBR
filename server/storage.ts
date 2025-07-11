import { 
  users, 
  bankAccounts, 
  transactions, 
  notifications, 
  fundRestrictions,
  type User, 
  type InsertUser,
  type BankAccount,
  type InsertBankAccount,
  type Transaction,
  type InsertTransaction,
  type Notification,
  type InsertNotification,
  type FundRestriction,
  type InsertFundRestriction
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sum, count, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Bank Accounts
  getBankAccountsByUserId(userId: number): Promise<BankAccount[]>;
  createBankAccount(account: InsertBankAccount): Promise<BankAccount>;
  updateBankAccountBalance(id: number, balance: string): Promise<void>;
  
  // Transactions
  getTransactionsByUserId(userId: number): Promise<Transaction[]>;
  getTransactionById(id: number): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransactionStatus(id: number, status: string): Promise<void>;
  getTransactionStats(userId: number): Promise<{
    totalBalance: string;
    pendingCount: number;
    todayCount: number;
    restrictedAmount: string;
  }>;
  
  // Notifications
  getNotificationsByUserId(userId: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: number): Promise<void>;
  
  // Fund Restrictions
  getActiveFundRestrictions(): Promise<FundRestriction[]>;
  createFundRestriction(restriction: InsertFundRestriction): Promise<FundRestriction>;
  releaseFundRestriction(id: number, releasedBy: number): Promise<void>;
  
  // Admin
  getAllPendingTransactions(): Promise<Transaction[]>;
  getSystemStats(): Promise<{
    totalTransactions: number;
    totalRestricted: number;
    totalVolume: string;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getBankAccountsByUserId(userId: number): Promise<BankAccount[]> {
    return await db.select().from(bankAccounts).where(eq(bankAccounts.userId, userId));
  }

  async createBankAccount(account: InsertBankAccount): Promise<BankAccount> {
    const [bankAccount] = await db.insert(bankAccounts).values(account).returning();
    return bankAccount;
  }

  async updateBankAccountBalance(id: number, balance: string): Promise<void> {
    await db.update(bankAccounts).set({ balance }).where(eq(bankAccounts.id, id));
  }

  async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
    return await db.select().from(transactions)
      .where(eq(transactions.fromUserId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async getTransactionById(id: number): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const [newTransaction] = await db.insert(transactions)
      .values({ ...transaction, transactionId })
      .returning();
    return newTransaction;
  }

  async updateTransactionStatus(id: number, status: string): Promise<void> {
    await db.update(transactions)
      .set({ status, updatedAt: new Date() })
      .where(eq(transactions.id, id));
  }

  async getTransactionStats(userId: number): Promise<{
    totalBalance: string;
    pendingCount: number;
    todayCount: number;
    restrictedAmount: string;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [balanceResult] = await db.select({ 
      balance: sum(bankAccounts.balance) 
    }).from(bankAccounts).where(eq(bankAccounts.userId, userId));

    const [pendingResult] = await db.select({ 
      count: count() 
    }).from(transactions).where(
      and(
        eq(transactions.fromUserId, userId),
        eq(transactions.status, 'pending')
      )
    );

    const [todayResult] = await db.select({ 
      count: count() 
    }).from(transactions).where(
      and(
        eq(transactions.fromUserId, userId),
        sql`DATE(${transactions.createdAt}) = DATE(${today})`
      )
    );

    const [restrictedResult] = await db.select({ 
      amount: sum(fundRestrictions.restrictedAmount)
    }).from(fundRestrictions)
      .innerJoin(transactions, eq(fundRestrictions.transactionId, transactions.id))
      .where(
        and(
          eq(transactions.fromUserId, userId),
          eq(fundRestrictions.status, 'active')
        )
      );

    return {
      totalBalance: balanceResult?.balance || '0.00',
      pendingCount: pendingResult?.count || 0,
      todayCount: todayResult?.count || 0,
      restrictedAmount: restrictedResult?.amount || '0.00'
    };
  }

  async getNotificationsByUserId(userId: number): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationAsRead(id: number): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  async getActiveFundRestrictions(): Promise<FundRestriction[]> {
    return await db.select().from(fundRestrictions)
      .where(eq(fundRestrictions.status, 'active'))
      .orderBy(desc(fundRestrictions.restrictedAt));
  }

  async createFundRestriction(restriction: InsertFundRestriction): Promise<FundRestriction> {
    const [newRestriction] = await db.insert(fundRestrictions).values(restriction).returning();
    return newRestriction;
  }

  async releaseFundRestriction(id: number, releasedBy: number): Promise<void> {
    await db.update(fundRestrictions)
      .set({ 
        status: 'released', 
        releasedAt: new Date(),
        releasedBy 
      })
      .where(eq(fundRestrictions.id, id));
  }

  async getAllPendingTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions)
      .where(eq(transactions.status, 'pending'))
      .orderBy(desc(transactions.createdAt));
  }

  async getSystemStats(): Promise<{
    totalTransactions: number;
    totalRestricted: number;
    totalVolume: string;
  }> {
    const [transactionCount] = await db.select({ 
      count: count() 
    }).from(transactions);

    const [restrictedCount] = await db.select({ 
      count: count() 
    }).from(fundRestrictions).where(eq(fundRestrictions.status, 'active'));

    const [volumeResult] = await db.select({ 
      volume: sum(transactions.amount) 
    }).from(transactions).where(eq(transactions.status, 'completed'));

    return {
      totalTransactions: transactionCount?.count || 0,
      totalRestricted: restrictedCount?.count || 0,
      totalVolume: volumeResult?.volume || '0.00'
    };
  }
}

export const storage = new DatabaseStorage();
