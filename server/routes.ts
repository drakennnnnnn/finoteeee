import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { requireAuth, type AuthRequest } from "./middleware/auth";
import { insertTransactionSchema, insertSubscriptionSchema, insertPriceTrackerSchema, insertRegretTrackerSchema, insertFinancialGoalSchema } from "@shared/schema";
import { getChatResponse } from "./openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Sample data endpoint for testing
  app.post("/api/sample-data", async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.dbUserId;
      
      // Clear existing data
      const existingTransactions = await storage.getTransactions(userId);
      for (const t of existingTransactions) {
        await storage.deleteTransaction(t.id, userId);
      }
      
      // Add sample transactions
      const sampleTransactions = [
        { date: new Date("2025-11-25"), type: "income" as const, category: "Salary", amount: "5000", description: "Monthly Salary", paymentMode: "Bank Transfer" },
        { date: new Date("2025-11-24"), type: "expense" as const, category: "Food", amount: "150", description: "Groceries", paymentMode: "Card" },
        { date: new Date("2025-11-23"), type: "expense" as const, category: "Travel", amount: "200", description: "Gas", paymentMode: "Card" },
        { date: new Date("2025-11-22"), type: "expense" as const, category: "Shopping", amount: "500", description: "Clothes", paymentMode: "Card" },
        { date: new Date("2025-11-21"), type: "expense" as const, category: "Bills", amount: "100", description: "Internet", paymentMode: "Bank Transfer" },
        { date: new Date("2025-11-20"), type: "expense" as const, category: "Health", amount: "250", description: "Doctor Visit", paymentMode: "Card" },
        { date: new Date("2025-11-19"), type: "expense" as const, category: "Food", amount: "80", description: "Restaurant", paymentMode: "UPI" },
        { date: new Date("2025-11-18"), type: "income" as const, category: "Freelance", amount: "1000", description: "Project Payment", paymentMode: "Bank Transfer" },
      ];
      
      for (const t of sampleTransactions) {
        await storage.createTransaction({
          ...t,
          userId,
        });
      }
      
      // Add sample subscriptions
      const existingSubs = await storage.getSubscriptions(userId);
      for (const s of existingSubs) {
        await storage.deleteSubscription(s.id, userId);
      }
      
      const sampleSubs = [
        { name: "Netflix", amount: "15.99", billingCycle: "monthly", category: "Entertainment", nextPaymentDate: new Date("2025-12-05"), isActive: true },
        { name: "Spotify", amount: "10.99", billingCycle: "monthly", category: "Entertainment", nextPaymentDate: new Date("2025-12-01"), isActive: true },
        { name: "Gym", amount: "50", billingCycle: "monthly", category: "Health", nextPaymentDate: new Date("2025-12-10"), isActive: true },
      ];
      
      for (const s of sampleSubs) {
        await storage.createSubscription({
          ...s,
          userId,
        });
      }
      
      // Add sample goals
      const existingGoals = await storage.getFinancialGoals(userId);
      for (const g of existingGoals) {
        await storage.deleteFinancialGoal(g.id, userId);
      }
      
      const sampleGoals = [
        { goalName: "Emergency Fund", targetAmount: "10000", currentAmount: "2500", deadline: new Date("2026-12-31"), category: "Savings", priority: "high" },
        { goalName: "Vacation", targetAmount: "5000", currentAmount: "1000", deadline: new Date("2026-06-30"), category: "Travel", priority: "medium" },
      ];
      
      for (const g of sampleGoals) {
        await storage.createFinancialGoal({
          ...g,
          userId,
        });
      }
      
      res.json({ success: true, message: "Sample data created successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // All routes require authentication
  app.use("/api", requireAuth);

  // ===== TRANSACTIONS =====
  app.get("/api/transactions", async (req: AuthRequest, res) => {
    try {
      const transactions = await storage.getTransactions(req.user!.dbUserId);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/transactions", async (req: AuthRequest, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction({
        ...(validatedData as any),
        userId: req.user!.dbUserId,
      });
      
      // Check for overspending and create alert if needed
      const allTransactions = await storage.getTransactions(req.user!.dbUserId);
      const monthExpenses = allTransactions
        .filter(t => {
          const tDate = new Date(t.date);
          const now = new Date();
          return t.type === "expense" && 
                 tDate.getMonth() === now.getMonth() && 
                 tDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const monthIncome = allTransactions
        .filter(t => {
          const tDate = new Date(t.date);
          const now = new Date();
          return t.type === "income" && 
                 tDate.getMonth() === now.getMonth() && 
                 tDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      if (monthExpenses > monthIncome * 0.8) {
        await storage.createAlert({
          userId: req.user!.dbUserId,
          type: "overspending",
          message: `You've spent $${monthExpenses.toFixed(2)} this month, which is ${Math.round((monthExpenses / monthIncome) * 100)}% of your monthly income.`,
          severity: monthExpenses > monthIncome ? "critical" : "warning",
          isRead: false,
        });
      }

      res.json(transaction);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/transactions/:id", async (req: AuthRequest, res) => {
    try {
      const transaction = await storage.updateTransaction(
        req.params.id,
        req.user!.dbUserId,
        req.body
      );
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/transactions/:id", async (req: AuthRequest, res) => {
    try {
      await storage.deleteTransaction(req.params.id, req.user!.dbUserId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== SUBSCRIPTIONS =====
  app.get("/api/subscriptions", async (req: AuthRequest, res) => {
    try {
      const subscriptions = await storage.getSubscriptions(req.user!.dbUserId);
      res.json(subscriptions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/subscriptions", async (req: AuthRequest, res) => {
    try {
      const validatedData = insertSubscriptionSchema.parse(req.body);
      const subscription = await storage.createSubscription({
        ...validatedData,
        userId: req.user!.dbUserId,
      });
      res.json(subscription);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/subscriptions/:id", async (req: AuthRequest, res) => {
    try {
      const subscription = await storage.updateSubscription(
        req.params.id,
        req.user!.dbUserId,
        req.body
      );
      if (!subscription) {
        return res.status(404).json({ error: "Subscription not found" });
      }
      res.json(subscription);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/subscriptions/:id", async (req: AuthRequest, res) => {
    try {
      await storage.deleteSubscription(req.params.id, req.user!.dbUserId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== ALERTS =====
  app.get("/api/alerts", async (req: AuthRequest, res) => {
    try {
      const alerts = await storage.getAlerts(req.user!.dbUserId);
      res.json(alerts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/alerts/:id", async (req: AuthRequest, res) => {
    try {
      const alert = await storage.updateAlert(
        req.params.id,
        req.user!.dbUserId,
        req.body
      );
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/alerts/mark-all-read", async (req: AuthRequest, res) => {
    try {
      await storage.markAllAlertsRead(req.user!.dbUserId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== CHAT =====
  app.get("/api/chat/messages", async (req: AuthRequest, res) => {
    try {
      const messages = await storage.getChatMessages(req.user!.dbUserId);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/chat/send", async (req: AuthRequest, res) => {
    try {
      const { content } = req.body;
      if (!content) {
        return res.status(400).json({ error: "Message content is required" });
      }

      // Save user message
      await storage.createChatMessage({
        userId: req.user!.dbUserId,
        role: "user",
        content,
      });

      // Get financial context
      const transactions = await storage.getTransactions(req.user!.dbUserId);
      const subscriptions = await storage.getSubscriptions(req.user!.dbUserId);
      
      const balance = transactions.reduce((sum, t) => {
        const amount = parseFloat(t.amount);
        return sum + (t.type === "income" ? amount : -amount);
      }, 0);
      
      const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const context = {
        balance,
        expenses,
        income,
        subscriptions: subscriptions.filter(s => s.isActive).length,
      };

      // Get AI response with timeout and fallback
      let aiResponse = "I appreciate your question! Based on your current financial data, I can see you have a balance of $" + balance.toFixed(2) + " with " + expenses.toFixed(2) + " in expenses. Keep up with your financial tracking!";
      try {
        aiResponse = await Promise.race([
          getChatResponse(content, context),
          new Promise((_, reject) => setTimeout(() => reject(new Error("AI response timeout")), 8000))
        ]) as string;
      } catch (aiError: any) {
        console.log("AI API error, using fallback response:", aiError.message);
      }

      // Save AI message
      const aiMessage = await storage.createChatMessage({
        userId: req.user!.dbUserId,
        role: "assistant",
        content: aiResponse,
      });

      res.json(aiMessage);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== PRICE TRACKERS =====
  app.get("/api/price-trackers", async (req: AuthRequest, res) => {
    try {
      const trackers = await storage.getPriceTrackers(req.user!.dbUserId);
      res.json(trackers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/price-trackers", async (req: AuthRequest, res) => {
    try {
      const validatedData = insertPriceTrackerSchema.parse(req.body);
      const tracker = await storage.createPriceTracker({
        ...validatedData,
        userId: req.user!.dbUserId,
      });
      res.json(tracker);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/price-trackers/:id", async (req: AuthRequest, res) => {
    try {
      const tracker = await storage.updatePriceTracker(
        req.params.id,
        req.user!.dbUserId,
        req.body
      );
      if (!tracker) {
        return res.status(404).json({ error: "Price tracker not found" });
      }
      res.json(tracker);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/price-trackers/:id", async (req: AuthRequest, res) => {
    try {
      await storage.deletePriceTracker(req.params.id, req.user!.dbUserId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== REGRET TRACKERS =====
  app.get("/api/regret-trackers", async (req: AuthRequest, res) => {
    try {
      const trackers = await storage.getRegretTrackers(req.user!.dbUserId);
      res.json(trackers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/regret-trackers", async (req: AuthRequest, res) => {
    try {
      const validatedData = insertRegretTrackerSchema.parse(req.body);
      const tracker = await storage.createRegretTracker({
        ...validatedData,
        userId: req.user!.dbUserId,
      });
      res.json(tracker);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/regret-trackers/:id", async (req: AuthRequest, res) => {
    try {
      await storage.deleteRegretTracker(req.params.id, req.user!.dbUserId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== FINANCIAL GOALS =====
  app.get("/api/goals", async (req: AuthRequest, res) => {
    try {
      const goals = await storage.getFinancialGoals(req.user!.dbUserId);
      res.json(goals);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/goals", async (req: AuthRequest, res) => {
    try {
      const validatedData = insertFinancialGoalSchema.parse(req.body);
      const goal = await storage.createFinancialGoal({
        ...validatedData,
        userId: req.user!.dbUserId,
      });
      res.json(goal);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/goals/:id", async (req: AuthRequest, res) => {
    try {
      const goal = await storage.updateFinancialGoal(
        req.params.id,
        req.user!.dbUserId,
        req.body
      );
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/goals/:id", async (req: AuthRequest, res) => {
    try {
      await storage.deleteFinancialGoal(req.params.id, req.user!.dbUserId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== CSV EXPORT =====
  app.get("/api/export/transactions", async (req: AuthRequest, res) => {
    try {
      const transactions = await storage.getTransactions(req.user!.dbUserId);
      const csv = [
        ["Date", "Type", "Category", "Amount", "Description", "Payment Mode"].join(","),
        ...transactions.map(t => [
          new Date(t.date).toLocaleDateString(),
          t.type,
          t.category,
          t.amount,
          t.description || "",
          t.paymentMode || ""
        ].map(v => `"${v}"`).join(","))
      ].join("\n");
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=transactions.csv");
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== FINANCIAL SCORE & BUDGET SUGGESTIONS =====
  app.get("/api/financial-score", async (req: AuthRequest, res) => {
    try {
      const transactions = await storage.getTransactions(req.user!.dbUserId);
      const subscriptions = await storage.getSubscriptions(req.user!.dbUserId);
      const budgets = await storage.getBudgets(req.user!.dbUserId);
      
      const totalIncome = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalExpenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;
      
      // Calculate spending consistency (lower variance = higher score)
      const monthlyExpenses = Array.from({ length: 12 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        return transactions
          .filter(t => {
            const tDate = new Date(t.date);
            return t.type === "expense" && tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
          })
          .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      }).filter(e => e > 0);
      
      const avgMonthlyExpense = monthlyExpenses.length > 0 ? monthlyExpenses.reduce((a, b) => a + b) / monthlyExpenses.length : 0;
      const variance = monthlyExpenses.length > 0 ? monthlyExpenses.reduce((sum, e) => sum + Math.pow(e - avgMonthlyExpense, 2), 0) / monthlyExpenses.length : 0;
      const stdDev = Math.sqrt(variance);
      const spendingConsistency = Math.max(0, Math.min(100, 100 - (stdDev / avgMonthlyExpense * 100)));
      
      // Budget adherence
      const budgetAdherence = budgets.length > 0 ? 75 : 50;
      
      // Subscription health (lower is better)
      const monthlySubscriptionCost = subscriptions.filter(s => s.isActive).reduce((sum, s) => sum + parseFloat(s.amount), 0);
      const subscriptionHealth = totalIncome > 0 ? Math.max(0, Math.min(100, 100 - (monthlySubscriptionCost / totalIncome * 100))) : 50;
      
      // Calculate Wealth DNA Score - ensure all values are valid numbers
      const validSavingsRate = isNaN(savingsRate) ? 0 : savingsRate;
      const validSpendingConsistency = isNaN(spendingConsistency) ? 50 : spendingConsistency;
      const validBudgetAdherence = isNaN(budgetAdherence) ? 50 : budgetAdherence;
      const validSubscriptionHealth = isNaN(subscriptionHealth) ? 50 : subscriptionHealth;
      
      const wealthDnaScore = Math.round((
        validSavingsRate * 0.4 + 
        Math.min(validSpendingConsistency, 100) * 0.3 + 
        validBudgetAdherence * 0.15 + 
        validSubscriptionHealth * 0.15
      ));
      
      const score = await storage.upsertFinancialScore({
        userId: req.user!.dbUserId,
        wealthDnaScore: isNaN(wealthDnaScore) ? 50 : wealthDnaScore,
        savingsRate: validSavingsRate.toFixed(2) as any,
        spendingConsistency: Math.round(validSpendingConsistency),
        budgetAdherence: Math.round(validBudgetAdherence),
        subscriptionHealth: Math.round(validSubscriptionHealth),
      });
      
      res.json(score);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/budget-suggestions", async (req: AuthRequest, res) => {
    try {
      const transactions = await storage.getTransactions(req.user!.dbUserId);
      const suggestions = await storage.getBudgetSuggestions(req.user!.dbUserId);
      
      // Calculate average spending per category
      const categoryAverages: { [key: string]: number[] } = {};
      transactions.filter(t => t.type === "expense").forEach(t => {
        if (!categoryAverages[t.category]) categoryAverages[t.category] = [];
        categoryAverages[t.category].push(parseFloat(t.amount));
      });
      
      // Generate suggestions for categories without accepted budget
      const acceptedCategories = suggestions.filter(s => s.isAccepted).map(s => s.category);
      
      for (const [category, amounts] of Object.entries(categoryAverages)) {
        if (!acceptedCategories.includes(category) && amounts.length > 0) {
          const avgAmount = amounts.reduce((a, b) => a + b) / amounts.length;
          const suggestedAmount = avgAmount * 0.85; // Suggest 15% reduction
          
          const existing = suggestions.find(s => s.category === category && !s.isAccepted);
          if (!existing) {
            await storage.createBudgetSuggestion({
              userId: req.user!.dbUserId,
              category,
              suggestedAmount: suggestedAmount.toFixed(2) as any,
              basedOnAverageSpending: avgAmount.toFixed(2) as any,
              reasoning: `Based on your average spending of $${avgAmount.toFixed(2)} in this category, we suggest $${suggestedAmount.toFixed(2)} to help you save 15%.`,
            });
          }
        }
      }
      
      const updatedSuggestions = await storage.getBudgetSuggestions(req.user!.dbUserId);
      res.json(updatedSuggestions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ===== ANALYTICS =====
  app.get("/api/analytics", async (req: AuthRequest, res) => {
    try {
      const transactions = await storage.getTransactions(req.user!.dbUserId);
      const subscriptions = await storage.getSubscriptions(req.user!.dbUserId);
      const budgets = await storage.getBudgets(req.user!.dbUserId);
      
      // Calculate metrics
      const totalIncome = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalExpenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalBalance = totalIncome - totalExpenses;
      
      // Monthly data
      const monthlyData: { [key: string]: { income: number; expenses: number } } = {};
      transactions.forEach(t => {
        const date = new Date(t.date);
        const month = date.toLocaleString('default', { month: 'short', year: 'numeric' });
        if (!monthlyData[month]) monthlyData[month] = { income: 0, expenses: 0 };
        const amount = parseFloat(t.amount);
        if (t.type === "income") monthlyData[month].income += amount;
        else monthlyData[month].expenses += amount;
      });
      
      // Category breakdown
      const categoryData: { [key: string]: number } = {};
      transactions.filter(t => t.type === "expense").forEach(t => {
        categoryData[t.category] = (categoryData[t.category] || 0) + parseFloat(t.amount);
      });
      
      // Subscription metrics
      const activeSubscriptions = subscriptions.filter(s => s.isActive).length;
      const monthlySubscriptionCost = subscriptions.filter(s => s.isActive).reduce((sum, s) => sum + parseFloat(s.amount), 0);
      
      res.json({
        totalBalance,
        totalIncome,
        totalExpenses,
        activeSubscriptions,
        monthlySubscriptionCost,
        budgetCount: budgets.length,
        transactionCount: transactions.length,
        monthlyData: Object.entries(monthlyData).map(([month, data]) => ({ month, ...data })),
        categoryData: Object.entries(categoryData).map(([category, amount]) => ({ category, amount })),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
