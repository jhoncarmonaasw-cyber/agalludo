import { motion } from "framer-motion";

interface DiceProps {
  value: number;
  isRolling: boolean;
  size?: "sm" | "md" | "lg";
}

export function Dice({ value, isRolling, size = "md" }: DiceProps) {
  const sizeClasses = {
    sm: "w-12 h-12 rounded-lg p-2",
    md: "w-24 h-24 rounded-2xl p-4",
    lg: "w-32 h-32 rounded-3xl p-6",
  };

  const dotSizeClasses = {
    sm: "w-2 h-2",
    md: "w-4 h-4",
    lg: "w-6 h-6",
  };

  const dot = `bg-current rounded-full ${dotSizeClasses[size]} shadow-sm`;

  // Dot positions for each face (1-6)
  const renderDots = () => {
    switch (value) {
      case 1:
        return <div className="flex justify-center items-center h-full"><div className={dot} /></div>;
      case 2:
        return (
          <div className="flex justify-between h-full p-1">
            <div className={`${dot} self-start`} />
            <div className={`${dot} self-end`} />
          </div>
        );
      case 3:
        return (
          <div className="flex justify-between h-full p-1">
            <div className={`${dot} self-start`} />
            <div className={`${dot} self-center`} />
            <div className={`${dot} self-end`} />
          </div>
        );
      case 4:
        return (
          <div className="flex flex-col justify-between h-full p-1">
            <div className="flex justify-between"><div className={dot} /><div className={dot} /></div>
            <div className="flex justify-between"><div className={dot} /><div className={dot} /></div>
          </div>
        );
      case 5:
        return (
          <div className="flex flex-col justify-between h-full p-1">
            <div className="flex justify-between"><div className={dot} /><div className={dot} /></div>
            <div className="flex justify-center"><div className={dot} /></div>
            <div className="flex justify-between"><div className={dot} /><div className={dot} /></div>
          </div>
        );
      case 6:
        return (
          <div className="flex flex-col justify-between h-full p-1">
            <div className="flex justify-between"><div className={dot} /><div className={dot} /></div>
            <div className="flex justify-between"><div className={dot} /><div className={dot} /></div>
            <div className="flex justify-between"><div className={dot} /><div className={dot} /></div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="perspective-1000">
      <motion.div
        animate={isRolling ? {
          rotateX: [0, 360, 720, 1080],
          rotateY: [0, 360, 720, 1080],
          scale: [1, 0.8, 1.1, 1],
        } : {
          rotateX: 0,
          rotateY: 0,
          scale: 1,
        }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        className={`
          relative bg-white text-primary border-4 border-primary/20 shadow-[0_8px_0_rgba(0,0,0,0.1)]
          ${sizeClasses[size]}
        `}
      >
        {renderDots()}
      </motion.div>
    </div>
  );
}
