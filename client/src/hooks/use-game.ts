import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { createGameSchema, joinGameSchema, gameActionSchema } from "@shared/schema";
import type { GameState } from "@shared/schema";
import { z } from "zod";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

// Helper to keep track of current session
const STORAGE_KEY_PLAYER = "pig_dice_player_id";
const STORAGE_KEY_GAME = "pig_dice_game_id";

export function useSession() {
  const getSession = () => ({
    playerId: localStorage.getItem(STORAGE_KEY_PLAYER),
    gameId: localStorage.getItem(STORAGE_KEY_GAME),
  });

  const setSession = (gameId: string, playerId: string) => {
    localStorage.setItem(STORAGE_KEY_GAME, gameId);
    localStorage.setItem(STORAGE_KEY_PLAYER, playerId);
  };

  const clearSession = () => {
    localStorage.removeItem(STORAGE_KEY_GAME);
    localStorage.removeItem(STORAGE_KEY_PLAYER);
  };

  return { ...getSession(), setSession, clearSession };
}

// GET Game State - Polling
export function useGameState(code: string | null) {
  return useQuery({
    queryKey: [api.games.get.path, code],
    queryFn: async () => {
      if (!code) return null;
      const url = buildUrl(api.games.get.path, { code });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch game");
      return await res.json() as GameState; // Using schema type directly as Zod any() was used in route
    },
    enabled: !!code,
    refetchInterval: 1000, // Poll every second for real-time feel
  });
}

// CREATE Game
export function useCreateGame() {
  const [, setLocation] = useLocation();
  const { setSession } = useSession();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (playerName: string) => {
      const data = { playerName };
      // Validate locally first (good practice)
      createGameSchema.parse(data);

      const res = await fetch(api.games.create.path, {
        method: api.games.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create game");
      }

      return api.games.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      setSession(data.gameId, data.playerId);
      setLocation(`/lobby/${data.gameId}`);
      toast({
        title: "¡Partida creada!",
        description: "Comparte el código con tus amigos.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// JOIN Game
export function useJoinGame() {
  const [, setLocation] = useLocation();
  const { setSession } = useSession();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ code, playerName }: { code: string; playerName: string }) => {
      const data = { playerName };
      joinGameSchema.parse(data);

      const url = buildUrl(api.games.join.path, { code });
      const res = await fetch(url, {
        method: api.games.join.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to join game");
      }

      return api.games.join.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      setSession(data.gameId, data.playerId);
      setLocation(`/lobby/${data.gameId}`);
      toast({
        title: "¡Te has unido!",
        description: "Esperando a que comience la partida.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error al unirse",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// GAME ACTIONS (Roll, Hold, Start)
export function useGameAction(code: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ playerId, action }: z.infer<typeof gameActionSchema>) => {
      const data = { playerId, action };
      gameActionSchema.parse(data);

      const url = buildUrl(api.games.action.path, { code });
      const res = await fetch(url, {
        method: api.games.action.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to perform action");
      }

      return api.games.action.responses[200].parse(await res.json());
    },
    onSuccess: (data, variables) => {
      // Immediate refetch to update UI snappily
      queryClient.invalidateQueries({ queryKey: [api.games.get.path, code] });
      
      // We don't toast on every roll to avoid spam, but maybe on specific events if needed
      if (variables.action === 'start') {
        toast({ title: "¡La partida ha comenzado!" });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Acción no permitida",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
