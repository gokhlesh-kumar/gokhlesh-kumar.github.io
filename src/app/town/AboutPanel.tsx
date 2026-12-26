import { Smartphone, Zap, Activity, Clock } from "lucide-react";
import { Counter } from "../components/Counter";
import { yearsOfExperience } from "../experience";

const STATS = [
  { value: 8, suffix: "+", label: "Production Apps", Icon: Smartphone, color: "var(--accent-teal)" },
  { value: 10, suffix: "K+", label: "Daily Operations Supported", Icon: Zap, color: "var(--accent-blue)" },
  { value: 60, suffix: "%", label: "Performance Optimization", Icon: Activity, color: "var(--accent-purple)" },
  { value: Math.floor(yearsOfExperience()), suffix: "+", label: "Years Production Experience", Icon: Clock, color: "var(--text-primary)" },
];

export function AboutPanel() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
          Gokhlesh Kumar
        </h3>
        <p className="text-sm font-medium mb-3" style={{ color: "var(--accent-teal)" }}>
          Senior Software Engineer
        </p>
        <p style={{ color: "var(--text-secondary)", lineHeight: "1.7" }}>
          Senior Software Engineer specializing in scalable, high-performance mobile apps
          with real-time systems and production deployments across Android &amp; iOS.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {STATS.map((stat, i) => (
          <div
            key={i}
            className="glass rounded-full px-3 py-1.5 flex items-center gap-2"
          >
            <stat.Icon size={14} style={{ color: stat.color }} />
            <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              <Counter value={stat.value} suffix={stat.suffix} /> {stat.label}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {["React Native", "TypeScript", "Firebase", "Real-time Systems"].map((tech) => (
          <span
            key={tech}
            className="glass rounded-full px-4 py-1.5 text-sm font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            {tech}
          </span>
        ))}
      </div>

      <div
        className="glass rounded-2xl p-5"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)",
        }}
      >
        <div className="flex items-center gap-3 mb-2">
          <h4 className="font-bold" style={{ color: "var(--text-primary)" }}>
            Currently Building
          </h4>
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </div>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Architecting real-time delivery systems at production scale — React Native
          performance, AI-based damage detection &amp; live operations.
        </p>
      </div>
    </div>
  );
}
