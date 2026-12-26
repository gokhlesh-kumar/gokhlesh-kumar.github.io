import type { MouseEvent } from "react";
import { motion } from "motion/react";
import { ExternalLink, Github, Sparkles } from "lucide-react";
import { MagneticButton } from "./MagneticButton";

interface Project {
  title: string;
  description: string;
  tags: string[];
  metrics: string[];
  gradient: string;
  liveUrl?: string;
  repoUrl?: string;
}

const projects: Project[] = [
  {
    title: "Delivery Management & Driver Operations App",
    description:
      "Enterprise-grade delivery management platform with driver and admin mobile apps, built using React Native for Android and iOS.",
    tags: [
      "React Native",
      "TypeScript",
      "Firebase",
      "FCM",
      "Twilio",
      "Native Modules",
    ],
    metrics: [
      "Biometric & face sign-off",
      "Live location tracking",
      "AI damage detection",
    ],
    gradient: "linear-gradient(135deg, var(--accent-teal), var(--accent-blue))",
  },
  {
    title: "Emotion Intelligence & Personality Profiling",
    description:
      "Research project exploring emotion intelligence and text-based personality profiling using deep learning models.",
    tags: ["Python", "TensorFlow", "LSTM", "RNN", "SVM"],
    metrics: [
      "ML models for sentiment",
      "Personality prediction",
      "Data-driven workflows",
    ],
    gradient:
      "linear-gradient(135deg, var(--accent-blue), var(--accent-purple))",
  },
];

function handleSpotlightMove(e: MouseEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export function FeaturedProjects({
  variant = "page",
}: { variant?: "page" | "panel" } = {}) {
  const isPanel = variant === "panel";
  const [primary, secondary] = projects;

  return (
    <section
      {...(isPanel ? {} : { id: "projects" })}
      className={isPanel ? "relative" : "relative overflow-x-hidden section-padding"}
    >
      {/* Background Blobs */}
      {!isPanel && (
        <>
          <div
            className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-3xl opacity-20 max-w-[100vw]"
            style={{ background: "var(--blob-purple)" }}
          />
          <div
            className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full blur-3xl opacity-20 max-w-[100vw]"
            style={{ background: "var(--blob-teal)" }}
          />
        </>
      )}

      <div className={isPanel ? "relative z-10 w-full" : "relative z-10 section-container"}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={isPanel ? "text-center mb-8" : "text-center mb-16"}
        >
          <h2
            className="section-heading font-bold mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Featured Projects
          </h2>
          <p className="body-text" style={{ color: "var(--text-secondary)" }}>
            Real-world applications that solve real problems
          </p>
        </motion.div>

        <div className={isPanel ? "grid gap-6" : "grid md:grid-cols-3 gap-8"}>
          {/* Primary project - spans 2 columns */}
          <ProjectCard project={primary} className="md:col-span-2" index={0} />

          <div className="flex flex-col gap-8">
            <ProjectCard project={secondary} className="flex-1" index={1} />

            {/* Filler bento tile */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="glass rounded-3xl p-6 flex flex-col items-center justify-center text-center gap-3"
            >
              <Sparkles
                className="w-6 h-6"
                style={{ color: "var(--accent-amber)" }}
              />
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                More projects shipping soon
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  className = "",
  index,
}: {
  project: Project;
  className?: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      whileHover={{ y: -10 }}
      onMouseMove={handleSpotlightMove}
      className={`glass spotlight-card rounded-3xl overflow-hidden group cursor-pointer transition-all hover:shadow-2xl ${className}`}
    >
      {/* Gradient Header */}
      <div
        className="h-48 relative overflow-hidden"
        style={{ background: project.gradient }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
            className="w-64 h-64 rounded-full"
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              filter: "blur(40px)",
            }}
          />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white text-center px-4">
            {project.title}
          </h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <p
          className="mb-6"
          style={{ color: "var(--text-secondary)", lineHeight: "1.7" }}
        >
          {project.description}
        </p>

        {/* Metrics */}
        <div className="flex flex-wrap gap-2 mb-6">
          {project.metrics.map((metric) => (
            <span
              key={metric}
              className="glass rounded-full px-3 py-1 text-sm font-medium"
              style={{ color: "var(--accent-teal)" }}
            >
              {metric}
            </span>
          ))}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-6">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="glass rounded-full px-3 py-1 text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Links */}
        {(project.liveUrl || project.repoUrl) && (
          <div className="flex gap-4">
            {project.liveUrl && (
              <MagneticButton
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium"
                style={{ color: "var(--accent-teal)" }}
              >
                <ExternalLink className="w-4 h-4" />
                View Live
              </MagneticButton>
            )}
            {project.repoUrl && (
              <MagneticButton
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                <Github className="w-4 h-4" />
                Code
              </MagneticButton>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
