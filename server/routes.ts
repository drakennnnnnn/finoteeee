import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { requireAuth, type AuthRequest } from "./middleware/auth";
import { insertTransactionSchema, insertSubscriptionSchema } from "@shared/schema";
import { getChatResponse } from "./openai";
// Simple in-memory rate limiter for chat endpoint (per user)
const chatRateMap: Map<string, { count: number; windowStart: number }> = new Map();
const CHAT_LIMIT = 20; // messages
const CHAT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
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
      const validatedData = insertTransactionSchema.parse({
        ...req.body,
        userId: req.user!.dbUserId,
        date: req.body.date ? new Date(req.body.date) : new Date(),
      });
      const transaction = await storage.createTransaction(validatedData);
      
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
      const validatedData = insertSubscriptionSchema.parse({
        ...req.body,
        userId: req.user!.dbUserId,
        nextPaymentDate: req.body.nextPaymentDate ? new Date(req.body.nextPaymentDate) : new Date(),
      });
      const subscription = await storage.createSubscription(validatedData);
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

      // Basic rate limiting per user to avoid abuse of the AI endpoint
      try {
        const uid = req.user!.dbUserId;
        const now = Date.now();
        const entry = chatRateMap.get(uid);
        if (!entry || now - entry.windowStart > CHAT_WINDOW_MS) {
          chatRateMap.set(uid, { count: 1, windowStart: now });
        } else {
          if (entry.count >= CHAT_LIMIT) {
            return res.status(429).json({ error: "Rate limit exceeded for chat. Please try again later." });
          }
          entry.count += 1;
          chatRateMap.set(uid, entry);
        }
      } catch (err) {
        // If rate limiter fails, don't block the request; log and continue
        console.error("Rate limiter error:", err);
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

      // Get AI response
      const aiResponse = await getChatResponse(content, context);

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

  return httpServer;
}
