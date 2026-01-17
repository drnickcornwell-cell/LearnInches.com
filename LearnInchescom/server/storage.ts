import { users, gameScores, type User, type InsertUser, type GameScore, type InsertGameScore } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Game score methods
  getAllScores(): Promise<GameScore[]>;
  getUserScores(userId: number): Promise<GameScore[]>;
  createScore(score: InsertGameScore): Promise<GameScore>;
  getLeaderboard(limit: number): Promise<GameScore[]>;
  getGameStats(): Promise<{
    totalGames: number;
    totalAttempts: number;
    averageAccuracy: number;
    highestStreak: number;
  }>;
  
  // Admin methods
  getAllPlayerEmails(): Promise<{ email: string; playerName: string; createdAt: Date }[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.name, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllScores(): Promise<GameScore[]> {
    return await db.select().from(gameScores).orderBy(desc(gameScores.createdAt));
  }

  async getUserScores(userId: number): Promise<GameScore[]> {
    return await db.select().from(gameScores)
      .where(eq(gameScores.userId, userId))
      .orderBy(desc(gameScores.createdAt));
  }

  async createScore(insertScore: InsertGameScore): Promise<GameScore> {
    const [score] = await db
      .insert(gameScores)
      .values(insertScore)
      .returning();
    return score;
  }

  async getLeaderboard(limit: number): Promise<GameScore[]> {
    return await db.select().from(gameScores)
      .orderBy(desc(gameScores.totalScore))
      .limit(limit);
  }

  async getGameStats(): Promise<{
    totalGames: number;
    totalAttempts: number;
    averageAccuracy: number;
    highestStreak: number;
  }> {
    const allScores = await db.select().from(gameScores);
    
    const totalGames = allScores.length;
    const totalAttempts = allScores.reduce((sum, score) => sum + score.totalAttempts, 0);
    const totalCorrect = allScores.reduce((sum, score) => sum + score.correctCount, 0);
    const averageAccuracy = totalAttempts > 0 ? (totalCorrect / totalAttempts) * 100 : 0;
    const highestStreak = allScores.reduce((max, score) => Math.max(max, score.bestStreak), 0);

    return {
      totalGames,
      totalAttempts,
      averageAccuracy: Math.round(averageAccuracy * 100) / 100,
      highestStreak,
    };
  }

  async getAllPlayerEmails(): Promise<{ email: string; playerName: string; createdAt: Date }[]> {
    const scores = await db.select({
      email: gameScores.playerEmail,
      playerName: gameScores.playerName,
      createdAt: gameScores.createdAt,
    }).from(gameScores)
      .orderBy(desc(gameScores.createdAt));
    
    const uniqueEmails = new Map<string, { email: string; playerName: string; createdAt: Date }>();
    for (const score of scores) {
      if (score.email && score.createdAt && !uniqueEmails.has(score.email)) {
        uniqueEmails.set(score.email, {
          email: score.email,
          playerName: score.playerName,
          createdAt: score.createdAt,
        });
      }
    }
    
    return Array.from(uniqueEmails.values());
  }
}

export const storage = new DatabaseStorage();
