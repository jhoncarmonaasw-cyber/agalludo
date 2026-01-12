import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Create Game
  app.post(api.games.create.path, async (req, res) => {
    try {
      const { playerName } = api.games.create.input.parse(req.body);
      const { game, host } = await storage.createGame(playerName);
      res.status(201).json({ gameId: game.id, playerId: host.id });
    } catch (err) {
      res.status(400).json({ message: "Error creating game" });
    }
  });

  // Join Game
  app.post(api.games.join.path.replace(':code', ':code'), async (req, res) => {
    try {
      const { playerName } = api.games.join.input.parse(req.body);
      const gameCode = req.params.code.toUpperCase();
      const { game, player } = await storage.joinGame(gameCode, playerName);
      res.status(200).json({ gameId: game.id, playerId: player.id });
    } catch (err) {
      if (err instanceof Error) {
        if (err.message.includes("no encontrada")) {
           return res.status(404).json({ message: err.message });
        }
        return res.status(400).json({ message: err.message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get Game State
  app.get(api.games.get.path.replace(':code', ':code'), async (req, res) => {
    const gameCode = req.params.code.toUpperCase();
    const game = await storage.getGame(gameCode);
    if (!game) {
      return res.status(404).json({ message: "Partida no encontrada" });
    }
    res.json(game);
  });

  // Perform Action
  app.post(api.games.action.path.replace(':code', ':code'), async (req, res) => {
    try {
      const { playerId, action } = api.games.action.input.parse(req.body);
      const gameCode = req.params.code.toUpperCase();
      
      const result = await storage.performAction(gameCode, playerId, action);
      res.json({ success: true, rolled: result.rolled });
    } catch (err) {
      if (err instanceof Error) {
        return res.status(400).json({ message: err.message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
