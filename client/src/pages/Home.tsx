import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateGame, useJoinGame } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Dices, Gamepad2, Users } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const createGame = useCreateGame();
  const joinGame = useJoinGame();
  
  // Handlers
  const handleCreate = () => {
    if (!playerName.trim()) return;
    createGame.mutate(playerName);
  };

  const handleJoin = () => {
    if (!playerName.trim() || !roomCode.trim()) return;
    joinGame.mutate({ code: roomCode.toUpperCase(), playerName });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-20 left-10 text-primary/10 animate-pulse delay-700">
        <Dices size={120} />
      </div>
      <div className="absolute bottom-20 right-10 text-secondary/10 animate-pulse">
        <Gamepad2 size={120} />
      </div>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-8 relative z-10"
      >
        <div className="text-center space-y-2">
          <h1 className="text-5xl md:text-7xl font-display font-extrabold text-primary drop-shadow-sm">
            Agalludo
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl font-medium">
            ¡El juego de dados más adictivo!
          </p>
        </div>

        <div className="grid gap-4 mt-8">
          {/* Create Game Dialog */}
          <Dialog>
            <DialogTrigger asChild>
              <Button size="lg" className="w-full text-xl h-16 rounded-2xl bg-primary hover:bg-primary/90 btn-bounce shadow-lg shadow-primary/20">
                <Dices className="mr-3 w-6 h-6" />
                Crear Nueva Partida
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-center text-2xl font-display">Crear Partida</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Tu Nombre</label>
                  <Input 
                    placeholder="Ej. Super Mario" 
                    value={playerName} 
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="text-lg h-12 rounded-xl border-2 focus-visible:ring-primary"
                  />
                </div>
                <Button 
                  onClick={handleCreate} 
                  disabled={createGame.isPending || !playerName}
                  className="w-full h-12 text-lg rounded-xl"
                >
                  {createGame.isPending ? "Creando..." : "¡Empezar!"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Join Game Dialog */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="lg" className="w-full text-xl h-16 rounded-2xl border-2 hover:bg-muted btn-bounce">
                <Users className="mr-3 w-6 h-6" />
                Unirse a Partida
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-center text-2xl font-display">Unirse a Sala</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Tu Nombre</label>
                  <Input 
                    placeholder="Ej. Luigi" 
                    value={playerName} 
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="text-lg h-12 rounded-xl border-2"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Código de Sala</label>
                  <Input 
                    placeholder="ABCD" 
                    maxLength={4}
                    value={roomCode} 
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    className="text-lg h-12 rounded-xl border-2 font-mono uppercase tracking-widest text-center"
                  />
                </div>
                <Button 
                  onClick={handleJoin} 
                  disabled={joinGame.isPending || !playerName || roomCode.length !== 4}
                  className="w-full h-12 text-lg rounded-xl"
                >
                  {joinGame.isPending ? "Uniéndose..." : "Entrar"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="text-center text-sm text-muted-foreground/60 font-medium pt-8">
          Juega con hasta 10 amigos • Sin registro
        </div>
      </motion.div>
    </div>
  );
}
