import { Player } from "@shared/schema";
import { User, Trophy, Crown } from "lucide-react";
import { clsx } from "clsx";
import { motion } from "framer-motion";

interface PlayerCardProps {
  player: Player;
  isActive: boolean;
  isMe: boolean;
  rank?: number;
}

export function PlayerCard({ player, isActive, isMe, rank }: PlayerCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx(
        "relative rounded-xl p-4 border-2 transition-all duration-300",
        isActive 
          ? "bg-white border-primary shadow-lg scale-105 z-10" 
          : "bg-white/50 border-transparent shadow-sm hover:bg-white hover:shadow-md",
        isMe && !isActive && "border-primary/30 bg-primary/5"
      )}
    >
      {isActive && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full shadow-sm">
          TURNO ACTUAL
        </div>
      )}
      
      {rank === 1 && (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 rounded-full p-1 shadow-md">
          <Crown className="w-4 h-4" />
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className={clsx(
          "w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-inner",
          isActive ? "bg-primary/10" : "bg-muted"
        )}>
          {player.avatar || <User className="w-5 h-5 text-muted-foreground" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-foreground truncate font-display text-lg leading-tight">
              {player.name}
            </h3>
            {isMe && <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-bold">YO</span>}
          </div>
          <div className="text-sm text-muted-foreground flex items-center gap-1">
             <Trophy className="w-3 h-3" />
             <span className="font-semibold">{player.score}</span> pts
          </div>
        </div>

        {isActive && player.turnScore > 0 && (
          <div className="bg-red-50 text-red-600 px-2 py-1 rounded-lg text-xs font-bold flex flex-col items-center border border-red-100">
            <span className="text-lg leading-none">+{player.turnScore}</span>
            <span className="text-[10px] opacity-75">en juego</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
