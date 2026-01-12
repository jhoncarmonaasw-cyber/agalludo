import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We use an in-memory storage for this game, but these schemas define our data shape
// and help with type safety across frontend and backend.

export const games = pgTable("games", {
  id: text("id").primaryKey(), // 4-character room code
  status: text("status").notNull(), // 'waiting', 'playing', 'finished'
  currentRound: integer("current_round").notNull().default(1),
  currentPlayerIndex: integer("current_player_index").notNull().default(0),
  winnerId: text("winner_id"),
  hostId: text("host_id").notNull(), // The player who created the game
});

export const players = pgTable("players", {
  id: text("id").primaryKey(),
  gameId: text("game_id").notNull(),
  name: text("name").notNull(),
  score: integer("score").notNull().default(0), // Total banked score
  turnScore: integer("turn_score").notNull().default(0), // Points currently at risk
  avatar: text("avatar"), // Random emoji
  isHost: boolean("is_host").default(false),
});

// Zod Schemas for API
export const createGameSchema = z.object({
  playerName: z.string().min(1, "El nombre es obligatorio").max(20),
});

export const joinGameSchema = z.object({
  playerName: z.string().min(1, "El nombre es obligatorio").max(20),
});

export const gameActionSchema = z.object({
  playerId: z.string(),
  action: z.enum(["roll", "hold", "start"]),
});

// Types
export type Game = typeof games.$inferSelect;
export type Player = typeof players.$inferSelect;

export type GameState = Game & {
  players: Player[];
  lastAction?: {
    player: string;
    type: string;
    value?: number;
    message: string;
  };
};
