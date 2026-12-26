import { motion } from "motion/react";

const techStackRow1 = [
  "React Native",
  "Swift",
  "Kotlin",
  "TypeScript",
  "Node.js",
  "GraphQL",
  "Firebase",
  "WebSocket",
];

const techStackRow2 = [
  "Redux",
  "Architecture",
  "Zustand",
  "React Query",
  "Tailwind CSS",
  "Framer Motion",
  "Expo",
  "Jest",
  "Detox",
];

function MarqueeRow({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden">
      <div className="marquee-track" {...(reverse ? { "data-reverse": true } : {})}>
        {doubled.map((tech, index) => (
          <span
            key={`${tech}-${index}`}
            className="glass rounded-full px-5 py-2.5 text-sm font-medium cursor-default mx-1.5 shrink-0"
            style={{ color: "var(--text-secondary)" }}
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}

export function TechStack({
  variant = "page",
}: { variant?: "page" | "panel" } = {}) {
  const isPanel = variant === "panel";
  return (
    <section
      {...(isPanel ? {} : { id: "tech" })}
      className={isPanel ? "relative" : "relative overflow-x-hidden section-padding"}
    >
      <div className={isPanel ? "relative z-10 w-full" : "relative z-10 section-container"}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={isPanel ? "text-center mb-6" : "text-center mb-10"}
        >
          <h2
            className="section-heading font-bold mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Tech Arsenal
          </h2>
          <p className="body-text" style={{ color: "var(--text-secondary)" }}>
            Core technologies and tools I use to build scalable production apps
          </p>
        </motion.div>

        <div className="space-y-4">
          <MarqueeRow items={techStackRow1} />
          <MarqueeRow items={techStackRow2} reverse />
        </div>
      </div>
    </section>
  );
}
