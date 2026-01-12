import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGameState, useSession, useGameAction } from "@/hooks/use-game";
import { Dice } from "@/components/Dice";
import { PlayerCard } from "@/components/PlayerCard";
import { GameLog } from "@/components/GameLog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Hand, RefreshCw, Trophy } from "lucide-react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";

export default function Game() {
  const { code } = useParams<{ code: string }>();
  const { data: game, isLoading } = useGameState(code);
  const { playerId } = useSession();
  const { mutate: performAction, isPending } = useGameAction(code);
  const [, setLocation] = useLocation();
  
  const [isRolling, setIsRolling] = useState(false);

  // Confetti on win
  useEffect(() => {
    if (game?.status === "finished") {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#f97316', '#06b6d4'],
      });
    }
  }, [game?.status]);

  if (isLoading || !game) return <div className="min-h-screen bg-background" />;

  // Redirect if game hasn't started
  if (game.status === "waiting") {
    setLocation(`/lobby/${code}`);
    return null;
  }

  const currentPlayer = game.players[game.currentPlayerIndex];
  const isMyTurn = currentPlayer.id === playerId;
  const currentTurnScore = currentPlayer.turnScore;
  
  // Find current dice value from lastAction if it was a roll
  const lastDiceValue = game.lastAction?.type === 'roll' ? game.lastAction.value : 1;

  const handleRoll = () => {
    if (!playerId) return;
    setIsRolling(true);
    // Fake rolling animation time
    setTimeout(() => {
      performAction({ playerId, action: "roll" });
      setIsRolling(false);
    }, 600);
  };

  const handleHold = () => {
    if (!playerId) return;
    performAction({ playerId, action: "hold" });
  };

  // --- GAME OVER SCREEN ---
  if (game.status === "finished") {
    const winner = game.players.find(p => p.id === game.winnerId);
    const sortedPlayers = [...game.players].sort((a, b) => b.score - a.score);

    return (
      <div className="min-h-screen p-6 flex flex-col items-center justify-center max-w-lg mx-auto space-y-8 bg-[url('/confetti-bg.png')] bg-cover">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          className="text-center space-y-4"
        >
          <div className="w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center mx-auto shadow-xl text-4xl mb-6 ring-8 ring-yellow-200">
            🏆
          </div>
          <h1 className="text-4xl font-display font-black text-primary">
            ¡Tenemos Ganador!
          </h1>
          <p className="text-2xl font-bold text-foreground">
            {winner?.name}
          </p>
          <div className="inline-block px-4 py-1 bg-yellow-100 text-yellow-800 rounded-full font-bold text-lg border border-yellow-200">
            {winner?.score} PUNTOS
          </div>
        </motion.div>

        <div className="w-full space-y-3 bg-white/50 backdrop-blur-sm p-6 rounded-3xl border border-white">
          <h3 className="text-center font-bold text-muted-foreground uppercase tracking-widest text-sm mb-4">Tabla de Clasificación</h3>
          {sortedPlayers.map((p, i) => (
            <PlayerCard key={p.id} player={p} isActive={false} isMe={p.id === playerId} rank={i + 1} />
          ))}
        </div>

        <Button onClick={() => setLocation("/")} size="lg" className="w-full rounded-xl h-14 text-lg">
          Volver al Inicio
        </Button>
      </div>
    );
  }

  // --- PLAYING SCREEN ---
  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto relative bg-background">
      {/* HEADER */}
      <header className="p-4 flex justify-between items-center bg-white/50 backdrop-blur border-b sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-lg text-sm">
            Ronda {game.currentRound}/3
          </div>
        </div>
        <div className="font-mono font-bold text-muted-foreground">
          {code}
        </div>
      </header>

      {/* GAME AREA */}
      <main className="flex-1 flex flex-col p-4 space-y-6 overflow-y-auto">
        
        {/* TURN INDICATOR */}
        <div className="text-center py-2">
          <AnimatePresence mode="wait">
            {isMyTurn ? (
              <motion.div 
                key="my-turn"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="inline-block bg-primary text-primary-foreground px-6 py-2 rounded-full font-display font-bold text-xl shadow-lg shadow-primary/25 animate-bounce"
              >
                ¡ES TU TURNO!
              </motion.div>
            ) : (
              <motion.div
                key="other-turn"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-muted-foreground font-medium text-lg"
              >
                Turno de <span className="font-bold text-foreground">{currentPlayer.name}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* DICE SECTION */}
        <div className="flex flex-col items-center justify-center py-8 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent rounded-full blur-3xl opacity-50 pointer-events-none" />
          <Dice 
            value={lastDiceValue || 1} 
            isRolling={isRolling} 
            size="lg"
          />
          
          <div className="mt-8 text-center min-h-[4rem]">
             <GameLog lastAction={game.lastAction} />
          </div>
        </div>

        {/* CURRENT TURN SCORE */}
        <div className="bg-secondary/10 border-2 border-secondary/20 rounded-2xl p-4 text-center">
          <div className="text-sm font-bold text-secondary uppercase tracking-widest mb-1">Puntos en Riesgo</div>
          <div className="text-4xl font-display font-black text-secondary-foreground">
            {currentTurnScore}
          </div>
        </div>

        {/* PLAYERS LIST */}
        <div className="space-y-3 pb-24">
          <h3 className="font-bold text-muted-foreground px-2 text-sm uppercase tracking-wider">Jugadores</h3>
          {game.players.map((player) => (
            <PlayerCard 
              key={player.id} 
              player={player} 
              isActive={player.id === currentPlayer.id} 
              isMe={player.id === playerId}
            />
          ))}
        </div>
      </main>

      {/* CONTROLS (Fixed at bottom) */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur border-t border-border z-30">
        <div className="max-w-md mx-auto grid grid-cols-2 gap-4">
          <Button 
            variant="outline" 
            size="lg"
            className="h-16 text-lg font-bold rounded-xl border-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
            disabled={!isMyTurn || isPending || isRolling || currentTurnScore === 0}
            onClick={handleHold}
          >
            <Hand className="mr-2 w-5 h-5" /> Plantarse
          </Button>
          
          <Button 
            size="lg"
            className="h-16 text-lg font-bold rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 btn-bounce"
            disabled={!isMyTurn || isPending || isRolling}
            onClick={handleRoll}
          >
            <RefreshCw className={`mr-2 w-6 h-6 ${isRolling ? "animate-spin" : ""}`} /> 
            Lanzar
          </Button>
        </div>
      </div>
    </div>
  );
}
