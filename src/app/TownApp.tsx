import { useEffect, useRef, useState, Suspense, Component } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { useTheme } from "next-themes";
import { useSearchParams } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { TownScene } from "./town/TownScene";
import { HUD } from "./town/HUD";
import { Minimap } from "./town/Minimap";
import { BuildingDialog } from "./town/BuildingDialog";
import { bindKeyboardControls } from "./town/inputState";
import { audioEngine } from "./town/audio/AudioEngine";
import { DAY_PALETTE, NIGHT_PALETTE } from "./town/palette";
import { BUILDINGS } from "./town/world";
import type { BuildingId } from "./town/types";

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function detectTouch(): boolean {
  if (typeof window === "undefined") return false;
  return "ontouchstart" in window || navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches;
}

class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function FallbackScreen({ reason }: { reason: string }) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center"
      style={{ background: "var(--bg-primary)", color: "var(--text-primary)" }}
    >
      <span className="text-5xl font-bold gradient-text">GK</span>
      <p className="max-w-md" style={{ color: "var(--text-secondary)" }}>
        {reason} The 3D town needs WebGL and motion support that isn't available here.
      </p>
      <a
        href="#/"
        className="glass rounded-full px-6 py-3 font-medium"
        style={{ color: "var(--accent-teal)" }}
      >
        Back to the portfolio →
      </a>
    </div>
  );
}

export default function TownApp() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [nearBuilding, setNearBuilding] = useState<BuildingId | null>(null);
  const [searchParams] = useSearchParams();
  const [openBuilding, setOpenBuilding] = useState<BuildingId | null>(
    () => BUILDINGS.find((b) => b.id === searchParams.get("open"))?.id ?? null,
  );
  const [soundOn, setSoundOn] = useState(false);
  const [webglOk] = useState(detectWebGL);
  const [isTouch] = useState(detectTouch);
  const positionRef = useRef(new THREE.Vector3(0, 0, 0));
  const nearBuildingRef = useRef<BuildingId | null>(null);

  useEffect(() => {
    setMounted(true);
    document.title = "Gokhlesh Kumar | 3D Town";
    const timeout = setTimeout(() => setShowIntro(false), 1100);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const unbind = bindKeyboardControls(() => {
      if (nearBuildingRef.current) setOpenBuilding(nearBuildingRef.current);
    });
    return unbind;
  }, []);

  const handleNearBuildingChange = (id: BuildingId | null) => {
    nearBuildingRef.current = id;
    setNearBuilding(id);
  };

  const handleEnter = () => {
    if (nearBuildingRef.current) {
      audioEngine.chime();
      setOpenBuilding(nearBuildingRef.current);
    }
  };

  const handleToggleSound = () => {
    const on = audioEngine.toggle();
    setSoundOn(on);
  };

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const prefersReducedMotion =
    mounted && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (mounted && (prefersReducedMotion || !webglOk)) {
    return (
      <FallbackScreen
        reason={
          prefersReducedMotion
            ? "Your system is set to reduce motion."
            : "WebGL isn't available in this browser."
        }
      />
    );
  }

  const isDark = resolvedTheme === "dark";
  const palette = isDark ? NIGHT_PALETTE : DAY_PALETTE;

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: palette.sky }}>
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[200] flex items-center justify-center"
            style={{ background: "var(--bg-primary)" }}
          >
            <div className="flex items-center gap-1">
              {["G", "K"].map((letter, i) => (
                <motion.span
                  key={letter}
                  initial={{ opacity: 0, scale: 0.4, rotate: -15, y: 20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.15, ease: [0.34, 1.56, 0.64, 1] }}
                  className="gradient-text text-6xl font-bold"
                >
                  {letter}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CanvasErrorBoundary fallback={<FallbackScreen reason="The 3D scene failed to load." />}>
        <Suspense fallback={null}>
          <Canvas shadows dpr={[1, 1.75]} flat gl={{ antialias: true }}>
            <TownScene
              palette={palette}
              isDark={isDark}
              positionRef={positionRef}
              onNearBuildingChange={handleNearBuildingChange}
            />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>

      <HUD
        isTouch={isTouch}
        nearBuilding={nearBuilding}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onEnter={handleEnter}
      />
      <Minimap positionRef={positionRef} />

      <BuildingDialog buildingId={openBuilding} onClose={() => setOpenBuilding(null)} />
    </div>
  );
}
