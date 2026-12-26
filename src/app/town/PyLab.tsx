import { useEffect, useRef, useState } from "react";

// Pinned to a known-stable Pyodide release line, loaded lazily from the CDN
// only when this panel opens — never bundled, so visitors who skip the Lab
// pay nothing for it.
const PYODIDE_VERSION = "0.29.5";
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const POINTS = 9000;

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<any>;
  }
}

let scriptPromise: Promise<void> | null = null;
let pyodidePromise: Promise<any> | null = null;

function loadPyodideScript(): Promise<void> {
  if (window.loadPyodide) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${PYODIDE_CDN}pyodide.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Couldn't load the Python runtime from the CDN."));
    document.head.appendChild(script);
  });
  return scriptPromise;
}

// Cached across opens/closes of the Lab dialog so the ~6MB WASM runtime is
// only ever downloaded and booted once per visit.
function getPyodide(): Promise<any> {
  if (!pyodidePromise) {
    pyodidePromise = loadPyodideScript().then(() => {
      if (!window.loadPyodide) throw new Error("Python runtime failed to initialize.");
      return window.loadPyodide({ indexURL: PYODIDE_CDN });
    });
  }
  return pyodidePromise;
}

function chaosGameSource(sides: number, points: number): string {
  return `
import random, math
from js import document

canvas = document.getElementById("py-lab-canvas")
ctx = canvas.getContext("2d")
w, h = canvas.width, canvas.height

sides = ${sides}
cx, cy = w / 2, h / 2
radius = min(w, h) / 2 - 10
verts = [
    (cx + radius * math.sin(2 * math.pi * i / sides), cy - radius * math.cos(2 * math.pi * i / sides))
    for i in range(sides)
]
palette = ["#22e6c5", "#818cf8", "#e879f9", "#fbbf24", "#f87171", "#6ee7b7", "#60a5fa", "#fdba74"]
colors = [palette[i % len(palette)] for i in range(sides)]

# Chaos game: repeatedly jump halfway toward a random vertex, plotting every
# landing point. Grouped into per-vertex buckets so we only touch ctx.fillStyle
# 'sides' times instead of once per point.
buckets = [[] for _ in range(sides)]
x, y = cx, cy
for _ in range(${points}):
    i = random.randrange(sides)
    vx, vy = verts[i]
    x = (x + vx) / 2
    y = (y + vy) / 2
    buckets[i].append((x, y))

ctx.clearRect(0, 0, w, h)
ctx.fillStyle = "#07080a"
ctx.fillRect(0, 0, w, h)
for i in range(sides):
    ctx.fillStyle = colors[i]
    for (px, py) in buckets[i]:
        ctx.fillRect(px, py, 2, 2)

"ok"
`;
}

type Status = "booting" | "ready" | "running" | "error";

export function PyLab() {
  const [status, setStatus] = useState<Status>("booting");
  const [error, setError] = useState("");
  const [sides, setSides] = useState(3);
  const [showSource, setShowSource] = useState(false);
  const pyRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderFractal = async (sidesValue: number) => {
    const py = pyRef.current;
    if (!py || !canvasRef.current) return;
    setStatus("running");
    try {
      await py.runPythonAsync(chaosGameSource(sidesValue, POINTS));
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The Python script failed to run.");
      setStatus("error");
    }
  };

  useEffect(() => {
    let cancelled = false;
    getPyodide()
      .then((py) => {
        if (cancelled) return;
        pyRef.current = py;
        renderFractal(sides);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Couldn't start the Python runtime.");
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
    // Intentionally run once on mount — reruns are triggered by the controls below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const busy = status === "booting" || status === "running";

  const handleSides = (next: number) => {
    setSides(next);
    renderFractal(next);
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
          ⚡ Code Lab
        </h3>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          A real Python interpreter (Pyodide, compiled to WebAssembly) running live in your
          browser right now — no server involved. It's playing the chaos game to paint a
          fractal.
        </p>
      </div>

      <div className="flex justify-center">
        <div className="glass rounded-2xl p-2 relative" style={{ width: 316, height: 316 }}>
          <canvas
            id="py-lab-canvas"
            ref={canvasRef}
            width={300}
            height={300}
            className="rounded-xl block"
          />
          {busy && (
            <div
              className="absolute inset-2 rounded-xl flex items-center justify-center text-sm font-medium text-center px-4"
              style={{ background: "rgba(0,0,0,0.55)", color: "white" }}
            >
              {status === "booting" ? "Booting Python runtime…" : "Running Python…"}
            </div>
          )}
          {status === "error" && (
            <div
              className="absolute inset-2 rounded-xl flex items-center justify-center text-center text-sm px-4"
              style={{ background: "rgba(0,0,0,0.7)", color: "#fca5a5" }}
            >
              {error || "Something went wrong."}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {[3, 4, 5, 6, 7, 8].map((n) => (
          <button
            key={n}
            onClick={() => handleSides(n)}
            disabled={busy}
            className="glass rounded-full w-9 h-9 text-sm font-bold disabled:opacity-40"
            style={{
              color: sides === n ? "white" : "var(--text-secondary)",
              background: sides === n ? "var(--accent-purple)" : undefined,
            }}
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => renderFractal(sides)}
          disabled={busy}
          className="glass rounded-full px-4 py-2 text-sm font-medium disabled:opacity-40"
          style={{ color: "var(--accent-teal)" }}
        >
          🎲 Regenerate
        </button>
      </div>

      <div>
        <button
          onClick={() => setShowSource((v) => !v)}
          className="text-xs font-medium underline"
          style={{ color: "var(--text-muted)" }}
        >
          {showSource ? "Hide" : "View"} the Python source
        </button>
        {showSource && (
          <pre
            className="mt-2 glass rounded-2xl p-4 text-xs overflow-x-auto whitespace-pre-wrap"
            style={{ color: "var(--text-secondary)" }}
          >
            {chaosGameSource(sides, POINTS).trim()}
          </pre>
        )}
      </div>
    </div>
  );
}
