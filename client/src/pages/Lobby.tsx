import { useParams } from "wouter";
import { useGameState, useSession, useGameAction } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { PlayerCard } from "@/components/PlayerCard";
import { Copy, Play, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export default function Lobby() {
  const { code } = useParams<{ code: string }>();
  const { data: game, isLoading } = useGameState(code);
  const { playerId } = useSession();
  const { mutate: performAction, isPending } = useGameAction(code);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-2xl font-display text-primary">Cargando sala...</div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-4xl font-display mb-4">Sala no encontrada</h1>
        <Button onClick={() => setLocation("/")}>Volver al Inicio</Button>
      </div>
    );
  }

  // If game started, redirect is handled by component update or user navigation
  // But actually, we can just render the GameBoard component if status is 'playing'
  // Let's do a redirect for cleaner separation if we had separate routes, 
  // but usually it's better to keep it in one "Room" wrapper.
  // For this implementation, I'll switch views based on status here.
  if (game.status !== "waiting") {
    // We'll replace the location to the game view so the URL stays consistent
    setLocation(`/game/${code}`);
    return null;
  }

  const isHost = game.hostId === playerId;
  const copyCode = () => {
    navigator.clipboard.writeText(code);
    toast({ title: "Código copiado", description: "Compártelo con tus amigos" });
  };

  const startGame = () => {
    if (game.players.length < 2) {
      toast({ 
        title: "Faltan jugadores", 
        description: "Necesitas al menos 2 jugadores para empezar.",
        variant: "destructive" 
      });
      return;
    }
    performAction({ playerId: playerId!, action: "start" });
  };

  return (
    <div className="min-h-screen p-6 max-w-md mx-auto flex flex-col">
      <header className="flex items-center justify-between mb-8">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="text-center">
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">CÓDIGO DE SALA</div>
          <button 
            onClick={copyCode}
            className="flex items-center justify-center gap-2 text-4xl font-mono font-bold text-primary hover:opacity-80 transition-opacity"
          >
            {code} <Copy className="w-5 h-5 opacity-50" />
          </button>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </header>

      <main className="flex-1 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-display font-bold">Sala de Espera</h2>
          <p className="text-muted-foreground">
            {game.players.length} jugadores conectados
          </p>
        </div>

        <div className="grid gap-3">
          {game.players.map((player) => (
            <PlayerCard 
              key={player.id} 
              player={player} 
              isActive={false} 
              isMe={player.id === playerId}
            />
          ))}
          
          {/* Empty slots placeholders to encourage more players */}
          {Array.from({ length: Math.max(0, 4 - game.players.length) }).map((_, i) => (
            <div key={i} className="h-16 border-2 border-dashed border-muted-foreground/20 rounded-xl flex items-center justify-center text-muted-foreground/40 font-medium">
              Esperando jugador...
            </div>
          ))}
        </div>

        <div className="mt-auto pt-8">
          {isHost ? (
            <Button 
              size="lg" 
              className="w-full h-14 text-xl rounded-xl shadow-lg shadow-primary/25 btn-bounce"
              onClick={startGame}
              disabled={isPending}
            >
              <Play className="mr-2 w-6 h-6" /> Comenzar Partida
            </Button>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="text-center p-4 bg-muted/50 rounded-xl border border-border"
            >
              <div className="loading-dots text-lg font-bold text-muted-foreground">
                Esperando al anfitrión
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
