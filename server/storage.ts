import { Game, Player, GameState } from "@shared/schema";

// In-memory storage for the game state
// Since the requirement is a simple game without registration, we don't need persistent DB storage
// for the game sessions themselves, making it faster and lighter.

export interface IStorage {
  createGame(hostName: string): Promise<{ game: Game; host: Player }>;
  joinGame(gameCode: string, playerName: string): Promise<{ game: Game; player: Player }>;
  getGame(gameCode: string): Promise<GameState | undefined>;
  performAction(gameCode: string, playerId: string, action: "roll" | "hold" | "start"): Promise<{ game: GameState; rolled?: number }>;
}

export class MemStorage implements IStorage {
  private games: Map<string, Game>;
  private players: Map<string, Player[]>;
  private lastActions: Map<string, GameState['lastAction']>;

  constructor() {
    this.games = new Map();
    this.players = new Map();
    this.lastActions = new Map();
  }

  private generateCode(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async createGame(hostName: string): Promise<{ game: Game; host: Player }> {
    let code = this.generateCode();
    while (this.games.has(code)) {
      code = this.generateCode();
    }

    const hostId = Math.random().toString(36).substring(7);
    
    const game: Game = {
      id: code,
      status: "waiting",
      currentRound: 1,
      currentPlayerIndex: 0,
      winnerId: null,
      hostId: hostId,
    };

    const host: Player = {
      id: hostId,
      gameId: code,
      name: hostName,
      score: 0,
      turnScore: 0,
      avatar: "👑",
      isHost: true,
    };

    this.games.set(code, game);
    this.players.set(code, [host]);
    return { game, host };
  }

  async joinGame(gameCode: string, playerName: string): Promise<{ game: Game; player: Player }> {
    const game = this.games.get(gameCode);
    if (!game) throw new Error("Partida no encontrada");
    if (game.status !== "waiting") throw new Error("La partida ya ha comenzado");
    
    const currentPlayers = this.players.get(gameCode) || [];
    if (currentPlayers.length >= 10) throw new Error("La partida está llena");

    const playerId = Math.random().toString(36).substring(7);
    const avatars = ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯"];
    const avatar = avatars[currentPlayers.length % avatars.length];

    const player: Player = {
      id: playerId,
      gameId: gameCode,
      name: playerName,
      score: 0,
      turnScore: 0,
      avatar,
      isHost: false,
    };

    currentPlayers.push(player);
    this.players.set(gameCode, currentPlayers);
    
    return { game, player };
  }

  async getGame(gameCode: string): Promise<GameState | undefined> {
    const game = this.games.get(gameCode);
    if (!game) return undefined;

    const players = this.players.get(gameCode) || [];
    const lastAction = this.lastActions.get(gameCode);

    return {
      ...game,
      players,
      lastAction
    };
  }

  async performAction(gameCode: string, playerId: string, action: "roll" | "hold" | "start"): Promise<{ game: GameState; rolled?: number }> {
    const game = this.games.get(gameCode);
    if (!game) throw new Error("Partida no encontrada");
    
    const players = this.players.get(gameCode) || [];
    const playerIndex = players.findIndex(p => p.id === playerId);
    const player = players[playerIndex];

    if (!player) throw new Error("Jugador no encontrado");

    // Start Game Logic
    if (action === "start") {
      if (!player.isHost) throw new Error("Solo el anfitrión puede iniciar la partida");
      if (players.length < 2) throw new Error("Se necesitan al menos 2 jugadores");
      game.status = "playing";
      this.lastActions.set(gameCode, {
        player: player.name,
        type: "start",
        message: "¡La partida ha comenzado!"
      });
      return { game: { ...game, players } };
    }

    // Gameplay Logic
    if (game.status !== "playing") throw new Error("La partida no está en curso");
    if (playerIndex !== game.currentPlayerIndex) throw new Error("No es tu turno");

    let rolled: number | undefined;

    if (action === "roll") {
      rolled = Math.floor(Math.random() * 6) + 1;
      
      if (rolled === 1) {
        player.turnScore = 0;
        this.nextTurn(game, players);
        this.lastActions.set(gameCode, {
          player: player.name,
          type: "roll",
          value: 1,
          message: `${player.name} sacó un 1 y perdió sus puntos del turno 😢`
        });
      } else {
        player.turnScore += rolled;
        this.lastActions.set(gameCode, {
          player: player.name,
          type: "roll",
          value: rolled,
          message: `${player.name} sacó un ${rolled}`
        });
      }
    } else if (action === "hold") {
      player.score += player.turnScore;
      const points = player.turnScore;
      player.turnScore = 0;
      
      // Check win condition (100 points)
      if (player.score >= 100) {
        game.status = "finished";
        game.winnerId = player.id;
        this.lastActions.set(gameCode, {
          player: player.name,
          type: "win",
          message: `¡${player.name} ha llegado a 100 puntos y GANA! 🏆`
        });
      } else {
        this.lastActions.set(gameCode, {
          player: player.name,
          type: "hold",
          message: `${player.name} se plantó con ${points} puntos`
        });
        this.nextTurn(game, players);
      }
    }

    return { game: { ...game, players, lastAction: this.lastActions.get(gameCode) }, rolled };
  }

  private nextTurn(game: Game, players: Player[]) {
    // Check if we need to end the game due to round limit (only if not already finished)
    if (game.status === "finished") return;

    game.currentPlayerIndex++;
    
    // Wrap around players
    if (game.currentPlayerIndex >= players.length) {
      game.currentPlayerIndex = 0;
      game.currentRound++;
      
      // End game after 3 rounds
      if (game.currentRound > 3) {
        game.status = "finished";
        // Find winner with highest score
        const winner = players.reduce((prev, current) => (prev.score > current.score) ? prev : current);
        game.winnerId = winner.id;
        this.lastActions.set(game.id, {
          player: winner.name,
          type: "finish",
          message: `¡Fin de las 3 rondas! ${winner.name} gana por agalludo con ${winner.score} puntos 🏆`
        });
      }
    }
  }
}

export const storage = new MemStorage();
