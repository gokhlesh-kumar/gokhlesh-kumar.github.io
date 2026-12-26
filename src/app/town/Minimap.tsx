import { useEffect, useRef } from "react";
import * as THREE from "three";
import { BUILDINGS, GROUND_HALF } from "./world";

interface MinimapProps {
  positionRef: React.MutableRefObject<THREE.Vector3>;
}

const SIZE = 120;

// Drawn imperatively on a 2D canvas outside the R3F render loop, throttled to
// ~12fps — the avatar position lives in a ref (not React state) specifically
// so nothing here needs to trigger a React re-render every frame.
export function Minimap({ positionRef }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let raf = 0;
    let last = 0;

    const toPx = (x: number, z: number): [number, number] => [
      ((x + GROUND_HALF) / (GROUND_HALF * 2)) * SIZE,
      ((z + GROUND_HALF) / (GROUND_HALF * 2)) * SIZE,
    ];

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 80) return;
      last = t;

      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = "rgba(10,12,20,0.35)";
      ctx.fillRect(0, 0, SIZE, SIZE);

      BUILDINGS.forEach((b) => {
        const [px, py] = toPx(b.anchor[0], b.anchor[1]);
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      const pos = positionRef.current;
      const [ax, ay] = toPx(pos.x, pos.z);
      ctx.fillStyle = "#22e6c5";
      ctx.beginPath();
      ctx.arc(ax, ay, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, SIZE - 1, SIZE - 1);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [positionRef]);

  return (
    <div className="fixed bottom-6 right-6 z-20 glass rounded-2xl p-1 pointer-events-none">
      <canvas ref={canvasRef} width={SIZE} height={SIZE} className="rounded-xl block" />
    </div>
  );
}
