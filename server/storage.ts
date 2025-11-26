import { 
  users, 
  transactions, 
  subscriptions, 
  alerts, 
  budgets, 
  chatMessages,
  priceTrackers,
  regretTrackers,
  financialGoals,
  financialScore,
  budgetSuggestions,
  type User, 
  type InsertUser,
  type Transaction,
  type InsertTransaction,
  type Subscription,
  type InsertSubscription,
  type Alert,
  type InsertAlert,
  type Budget,
  type InsertBudget,
  type ChatMessage,
  type InsertChatMessage,
  type PriceTracker,
  type InsertPriceTracker,
  type RegretTracker,
  type InsertRegretTracker,
  type FinancialGoal,
  type InsertFinancialGoal,
  type FinancialScore,
  type InsertFinancialScore,
  type BudgetSuggestion,
  type InsertBudgetSuggestion
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Transactions
  getTransactions(userId: string): Promise<Transaction[]>;
  getTransaction(id: string, userId: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, userId: string, data: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string, userId: string): Promise<void>;
  
  // Subscriptions
  getSubscriptions(userId: string): Promise<Subscription[]>;
  getSubscription(id: string, userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: string, userId: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined>;
  deleteSubscription(id: string, userId: string): Promise<void>;
  
  // Alerts
  getAlerts(userId: string): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlert(id: string, userId: string, data: Partial<InsertAlert>): Promise<Alert | undefined>;
  markAllAlertsRead(userId: string): Promise<void>;
  
  // Budgets
  getBudgets(userId: string): Promise<Budget[]>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  
  // Chat Messages
  getChatMessages(userId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Price Trackers
  getPriceTrackers(userId: string): Promise<PriceTracker[]>;
  createPriceTracker(tracker: InsertPriceTracker): Promise<PriceTracker>;
  updatePriceTracker(id: string, userId: string, data: Partial<InsertPriceTracker>): Promise<PriceTracker | undefined>;
  deletePriceTracker(id: string, userId: string): Promise<void>;
  
  // Regret Trackers
  getRegretTrackers(userId: string): Promise<RegretTracker[]>;
  createRegretTracker(tracker: InsertRegretTracker): Promise<RegretTracker>;
  deleteRegretTracker(id: string, userId: string): Promise<void>;
  
  // Financial Goals
  getFinancialGoals(userId: string): Promise<FinancialGoal[]>;
  createFinancialGoal(goal: InsertFinancialGoal): Promise<FinancialGoal>;
  updateFinancialGoal(id: string, userId: string, data: Partial<InsertFinancialGoal>): Promise<FinancialGoal | undefined>;
  deleteFinancialGoal(id: string, userId: string): Promise<void>;
  
  // Financial Score
  getFinancialScore(userId: string): Promise<FinancialScore | undefined>;
  upsertFinancialScore(score: InsertFinancialScore): Promise<FinancialScore>;
  
  // Budget Suggestions
  getBudgetSuggestions(userId: string): Promise<BudgetSuggestion[]>;
  createBudgetSuggestion(suggestion: InsertBudgetSuggestion): Promise<BudgetSuggestion>;
  acceptBudgetSuggestion(id: string, userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.firebaseUid, firebaseUid));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Transactions
  async getTransactions(userId: string): Promise<Transaction[]> {
    return db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.date));
  }

  async getTransaction(id: string, userId: string): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
    return transaction || undefined;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [created] = await db.insert(transactions).values(transaction).returning();
    return created;
  }

  async updateTransaction(id: string, userId: string, data: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const [updated] = await db.update(transactions)
      .set(data)
      .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
      .returning();
    return updated || undefined;
  }

  async deleteTransaction(id: string, userId: string): Promise<void> {
    await db.delete(transactions).where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
  }

  // Subscriptions
  async getSubscriptions(userId: string): Promise<Subscription[]> {
    return db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).orderBy(desc(subscriptions.createdAt));
  }

  async getSubscription(id: string, userId: string): Promise<Subscription | undefined> {
    const [subscription] = await db.select().from(subscriptions).where(and(eq(subscriptions.id, id), eq(subscriptions.userId, userId)));
    return subscription || undefined;
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [created] = await db.insert(subscriptions).values(subscription).returning();
    return created;
  }

  async updateSubscription(id: string, userId: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const [updated] = await db.update(subscriptions)
      .set(data)
      .where(and(eq(subscriptions.id, id), eq(subscriptions.userId, userId)))
      .returning();
    return updated || undefined;
  }

  async deleteSubscription(id: string, userId: string): Promise<void> {
    await db.delete(subscriptions).where(and(eq(subscriptions.id, id), eq(subscriptions.userId, userId)));
  }

  // Alerts
  async getAlerts(userId: string): Promise<Alert[]> {
    return db.select().from(alerts).where(eq(alerts.userId, userId)).orderBy(desc(alerts.createdAt));
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [created] = await db.insert(alerts).values(alert).returning();
    return created;
  }

  async updateAlert(id: string, userId: string, data: Partial<InsertAlert>): Promise<Alert | undefined> {
    const [updated] = await db.update(alerts)
      .set(data)
      .where(and(eq(alerts.id, id), eq(alerts.userId, userId)))
      .returning();
    return updated || undefined;
  }

  async markAllAlertsRead(userId: string): Promise<void> {
    await db.update(alerts)
      .set({ isRead: true })
      .where(eq(alerts.userId, userId));
  }

  // Budgets
  async getBudgets(userId: string): Promise<Budget[]> {
    return db.select().from(budgets).where(eq(budgets.userId, userId));
  }

  async createBudget(budget: InsertBudget): Promise<Budget> {
    const [created] = await db.insert(budgets).values(budget).returning();
    return created;
  }

  // Chat Messages
  async getChatMessages(userId: string): Promise<ChatMessage[]> {
    return db.select().from(chatMessages).where(eq(chatMessages.userId, userId)).orderBy(chatMessages.createdAt);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [created] = await db.insert(chatMessages).values(message).returning();
    return created;
  }

  // Price Trackers
  async getPriceTrackers(userId: string): Promise<PriceTracker[]> {
    return db.select().from(priceTrackers).where(eq(priceTrackers.userId, userId)).orderBy(desc(priceTrackers.createdAt));
  }

  async createPriceTracker(tracker: InsertPriceTracker): Promise<PriceTracker> {
    const [created] = await db.insert(priceTrackers).values(tracker).returning();
    return created;
  }

  async updatePriceTracker(id: string, userId: string, data: Partial<InsertPriceTracker>): Promise<PriceTracker | undefined> {
    const [updated] = await db.update(priceTrackers)
      .set(data)
      .where(and(eq(priceTrackers.id, id), eq(priceTrackers.userId, userId)))
      .returning();
    return updated || undefined;
  }

  async deletePriceTracker(id: string, userId: string): Promise<void> {
    await db.delete(priceTrackers).where(and(eq(priceTrackers.id, id), eq(priceTrackers.userId, userId)));
  }

  // Regret Trackers
  async getRegretTrackers(userId: string): Promise<RegretTracker[]> {
    return db.select().from(regretTrackers).where(eq(regretTrackers.userId, userId)).orderBy(desc(regretTrackers.createdAt));
  }

  async createRegretTracker(tracker: InsertRegretTracker): Promise<RegretTracker> {
    const [created] = await db.insert(regretTrackers).values(tracker).returning();
    return created;
  }

  async deleteRegretTracker(id: string, userId: string): Promise<void> {
    await db.delete(regretTrackers).where(and(eq(regretTrackers.id, id), eq(regretTrackers.userId, userId)));
  }

  // Financial Goals
  async getFinancialGoals(userId: string): Promise<FinancialGoal[]> {
    return db.select().from(financialGoals).where(eq(financialGoals.userId, userId)).orderBy(desc(financialGoals.createdAt));
  }

  async createFinancialGoal(goal: InsertFinancialGoal): Promise<FinancialGoal> {
    const [created] = await db.insert(financialGoals).values(goal).returning();
    return created;
  }

  async updateFinancialGoal(id: string, userId: string, data: Partial<InsertFinancialGoal>): Promise<FinancialGoal | undefined> {
    const [updated] = await db.update(financialGoals)
      .set(data)
      .where(and(eq(financialGoals.id, id), eq(financialGoals.userId, userId)))
      .returning();
    return updated || undefined;
  }

  async deleteFinancialGoal(id: string, userId: string): Promise<void> {
    await db.delete(financialGoals).where(and(eq(financialGoals.id, id), eq(financialGoals.userId, userId)));
  }

  // Financial Score
  async getFinancialScore(userId: string): Promise<FinancialScore | undefined> {
    const [score] = await db.select().from(financialScore).where(eq(financialScore.userId, userId));
    return score || undefined;
  }

  async upsertFinancialScore(score: InsertFinancialScore): Promise<FinancialScore> {
    const existing = await this.getFinancialScore(score.userId);
    if (existing) {
      const [updated] = await db.update(financialScore)
        .set(score)
        .where(eq(financialScore.userId, score.userId))
        .returning();
      return updated;
    }
    const [created] = await db.insert(financialScore).values(score).returning();
    return created;
  }

  // Budget Suggestions
  async getBudgetSuggestions(userId: string): Promise<BudgetSuggestion[]> {
    return db.select().from(budgetSuggestions).where(eq(budgetSuggestions.userId, userId)).orderBy(desc(budgetSuggestions.createdAt));
  }

  async createBudgetSuggestion(suggestion: InsertBudgetSuggestion): Promise<BudgetSuggestion> {
    const [created] = await db.insert(budgetSuggestions).values(suggestion).returning();
    return created;
  }

  async acceptBudgetSuggestion(id: string, userId: string): Promise<void> {
    await db.update(budgetSuggestions)
      .set({ isAccepted: true })
      .where(and(eq(budgetSuggestions.id, id), eq(budgetSuggestions.userId, userId)));
  }
}

export const storage = new DatabaseStorage();
