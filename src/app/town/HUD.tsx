import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Volume2, VolumeX, Sun, Moon } from "lucide-react";
import { movementState, moveTarget } from "./inputState";
import type { BuildingId } from "./types";
import { BUILDINGS } from "./world";

interface HUDProps {
  isTouch: boolean;
  nearBuilding: BuildingId | null;
  soundOn: boolean;
  onToggleSound: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onEnter: () => void;
}

export function HUD({
  isTouch,
  nearBuilding,
  soundOn,
  onToggleSound,
  isDark,
  onToggleTheme,
  onEnter,
}: HUDProps) {
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setShowHint(false), 5500);
    const onKey = () => setShowHint(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const nearLabel = nearBuilding
    ? BUILDINGS.find((b) => b.id === nearBuilding)?.label
    : null;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Top bar */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-auto">
        <span className="text-xl font-bold gradient-text">GK · Town</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle day/night"
            className="glass rounded-full w-10 h-10 flex items-center justify-center"
            style={{ color: "var(--accent-amber)" }}
          >
            {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
          <button
            onClick={onToggleSound}
            aria-label={soundOn ? "Mute sound" : "Enable sound"}
            className="glass rounded-full w-10 h-10 flex items-center justify-center"
            style={{ color: "var(--accent-teal)" }}
          >
            {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <a
            href="#/"
            className="glass rounded-full px-3 py-2 text-xs font-medium whitespace-nowrap"
            style={{ color: "var(--text-secondary)" }}
          >
            ← Back to portfolio
          </a>
        </div>
      </div>

      {/* Movement hint */}
      <AnimatePresence>
        {showHint && !isTouch && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 glass rounded-full px-4 py-2 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            ⌨ WASD to move · Click the ground to walk · E to enter
          </motion.div>
        )}
      </AnimatePresence>

      {/* Proximity prompt */}
      <AnimatePresence>
        {nearLabel && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={onEnter}
            className="absolute bottom-28 sm:bottom-10 left-1/2 -translate-x-1/2 glass-strong rounded-full px-5 py-3 text-sm font-medium pointer-events-auto"
            style={{ color: "var(--accent-teal)" }}
          >
            {isTouch ? `Tap to enter ${nearLabel}` : `Press E to enter ${nearLabel}`}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile D-pad */}
      {isTouch && (
        <div className="absolute bottom-6 left-6 grid grid-cols-3 grid-rows-3 gap-1 pointer-events-auto w-36 h-36">
          <div />
          <DPadButton dir="forward" label="▲" className="col-start-2 row-start-1" />
          <div />
          <DPadButton dir="left" label="◀" className="col-start-1 row-start-2" />
          <div />
          <DPadButton dir="right" label="▶" className="col-start-3 row-start-2" />
          <div />
          <DPadButton dir="backward" label="▼" className="col-start-2 row-start-3" />
          <div />
        </div>
      )}
    </div>
  );
}

function DPadButton({
  dir,
  label,
  className,
}: {
  dir: keyof typeof movementState;
  label: string;
  className?: string;
}) {
  const set = (value: boolean) => (movementState[dir] = value);
  return (
    <button
      className={`glass rounded-xl flex items-center justify-center text-lg font-bold ${className}`}
      style={{ color: "var(--accent-teal)" }}
      onPointerDown={(e) => {
        e.preventDefault();
        moveTarget.active = false;
        set(true);
      }}
      onPointerUp={() => set(false)}
      onPointerLeave={() => set(false)}
      onPointerCancel={() => set(false)}
    >
      {label}
    </button>
  );
}
