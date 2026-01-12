import { GameState } from "@shared/schema";
import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";

export function GameLog({ lastAction }: { lastAction?: GameState['lastAction'] }) {
  // We could build a history array here if we wanted persistent log, 
  // but for simplicity we'll just show the latest meaningful action.
  
  if (!lastAction) return null;

  return (
    <div className="bg-white/80 backdrop-blur rounded-xl p-4 border border-border shadow-sm text-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={lastAction.message + Date.now()}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-lg font-medium text-foreground"
        >
          <span className="font-bold text-primary">{lastAction.player}</span>
          <span className="text-muted-foreground"> {lastAction.message}</span>
          {lastAction.value !== undefined && (
            <span className="ml-2 font-bold text-2xl inline-block bg-accent/10 text-accent-foreground px-2 rounded-md">
              {lastAction.value}
            </span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
