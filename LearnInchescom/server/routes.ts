import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGameScoreSchema } from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "drnickcornwell@gmail.com";
const adminTokens = new Map<string, { email: string; expiresAt: number }>();

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function verifyAdminToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const token = authHeader.slice(7);
  const session = adminTokens.get(token);
  
  if (!session || session.expiresAt < Date.now()) {
    adminTokens.delete(token);
    return res.status(401).json({ message: "Session expired" });
  }
  
  if (session.email !== ADMIN_EMAIL) {
    return res.status(403).json({ message: "Forbidden" });
  }
  
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all game scores (for leaderboard or statistics)
  app.get("/api/scores", async (req, res) => {
    try {
      const scores = await storage.getAllScores();
      res.json(scores);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scores" });
    }
  });

  // Get a specific user's scores
  app.get("/api/scores/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const scores = await storage.getUserScores(userId);
      res.json(scores);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user scores" });
    }
  });

  // Save a new game score
  app.post("/api/scores", async (req, res) => {
    try {
      const result = insertGameScoreSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Invalid score data", 
          errors: result.error.issues 
        });
      }

      const score = await storage.createScore(result.data);
      res.status(201).json(score);
    } catch (error) {
      res.status(500).json({ message: "Failed to save score" });
    }
  });

  // Get leaderboard (top scores)
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Get game statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getGameStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch game statistics" });
    }
  });

  // Admin login
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
      }
      
      const adminPassword = process.env.ADMIN_PASSWORD;
      if (!adminPassword) {
        return res.status(500).json({ message: "Admin not configured" });
      }
      
      if (email !== ADMIN_EMAIL || password !== adminPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = generateToken();
      const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
      adminTokens.set(token, { email, expiresAt });
      
      res.json({ token, expiresAt });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Admin: Get all player emails (protected)
  app.get("/api/admin/emails", verifyAdminToken, async (req, res) => {
    try {
      const emails = await storage.getAllPlayerEmails();
      res.json(emails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch emails" });
    }
  });

  // Admin: Logout
  app.post("/api/admin/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      adminTokens.delete(token);
    }
    res.json({ message: "Logged out" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
