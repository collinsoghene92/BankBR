import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTransactionSchema, insertNotificationSchema, insertFundRestrictionSchema } from "@shared/schema";
import { z } from "zod";

const paymentSchema = insertTransactionSchema.extend({
  pixKey: z.string().optional(),
  pixKeyType: z.enum(['cpf', 'email', 'phone', 'random']).optional(),
  recipientBank: z.string().optional(),
  recipientAgency: z.string().optional(),
  recipientAccount: z.string().optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Mock user for development (in production, use proper authentication)
  const mockUserId = 1;

  // Dashboard stats
  app.get('/api/dashboard/stats', async (req, res) => {
    try {
      const stats = await storage.getTransactionStats(mockUserId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
  });

  // Get transactions
  app.get('/api/transactions', async (req, res) => {
    try {
      const transactions = await storage.getTransactionsByUserId(mockUserId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  // Get transaction by ID
  app.get('/api/transactions/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const transaction = await storage.getTransactionById(id);
      
      if (!transaction) {
        return res.status(404).json({ error: 'Transaction not found' });
      }
      
      res.json(transaction);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch transaction' });
    }
  });

  // Create payment
  app.post('/api/payments', async (req, res) => {
    try {
      const validatedData = paymentSchema.parse(req.body);
      
      // Set initial status based on restrictions
      const status = validatedData.requiresManualApproval ? 'pending' : 'processing';
      
      const transaction = await storage.createTransaction({
        ...validatedData,
        fromUserId: mockUserId,
        status,
        canWithdraw: !validatedData.isRestricted
      });

      // Create notification for recipient
      if (validatedData.notifyRecipient) {
        await storage.createNotification({
          userId: validatedData.toUserId,
          transactionId: transaction.id,
          type: 'payment_received',
          title: 'Pagamento Recebido',
          message: `Você recebeu um pagamento de R$ ${validatedData.amount}`
        });
      }

      // Create fund restriction if needed
      if (validatedData.isRestricted) {
        await storage.createFundRestriction({
          transactionId: transaction.id,
          restrictedAmount: validatedData.amount,
          reason: 'Pagamento com restrição de saque',
          restrictedBy: mockUserId,
          status: 'active'
        });
      }

      res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid payment data', details: error.errors });
      }
      res.status(500).json({ error: 'Failed to create payment' });
    }
  });

  // Update transaction status
  app.patch('/api/transactions/:id/status', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!['pending', 'processing', 'completed', 'failed', 'held'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      await storage.updateTransactionStatus(id, status);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update transaction status' });
    }
  });

  // Get notifications
  app.get('/api/notifications', async (req, res) => {
    try {
      const notifications = await storage.getNotificationsByUserId(mockUserId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  });

  // Mark notification as read
  app.patch('/api/notifications/:id/read', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.markNotificationAsRead(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to mark notification as read' });
    }
  });

  // Admin routes
  app.get('/api/admin/fund-restrictions', async (req, res) => {
    try {
      const restrictions = await storage.getActiveFundRestrictions();
      res.json(restrictions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch fund restrictions' });
    }
  });

  // Release fund restriction
  app.post('/api/admin/fund-restrictions/:id/release', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.releaseFundRestriction(id, mockUserId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to release fund restriction' });
    }
  });

  // Get system stats
  app.get('/api/admin/stats', async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch system stats' });
    }
  });

  // Validate PIX key
  app.post('/api/validate/pix', async (req, res) => {
    try {
      const { pixKey, pixKeyType } = req.body;
      
      // Basic validation - in production, integrate with Brazilian banking APIs
      let isValid = false;
      
      switch (pixKeyType) {
        case 'cpf':
          isValid = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(pixKey);
          break;
        case 'email':
          isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pixKey);
          break;
        case 'phone':
          isValid = /^\(\d{2}\) \d{4,5}-\d{4}$/.test(pixKey);
          break;
        case 'random':
          isValid = /^[a-zA-Z0-9-]{32}$/.test(pixKey);
          break;
      }
      
      res.json({ isValid, recipientName: isValid ? 'Destinatário Válido' : null });
    } catch (error) {
      res.status(500).json({ error: 'Failed to validate PIX key' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
